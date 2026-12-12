/** @anchor api:cex:server
 * @tags api */

import express from "express";
import { createServer } from "http";
import { WebSocketServer } from "ws";
import { ExchangeGateway } from "./gateway";
import { createHandlers } from "./handlers";
import { setupFillStreaming } from "./ws-fills";
import { isPskConfigured, isValidPsk, pskGuard } from "./middleware/psk";

// Prevent process crash on unhandled errors from safe-cex internals
process.on("unhandledRejection", (reason: any) => {
  const msg = reason?.response?.data?.msg || reason?.message || String(reason);
  console.error("[UNHANDLED REJECTION]", msg);
});

process.on("uncaughtException", (err: Error) => {
  console.error("[UNCAUGHT EXCEPTION]", err.message);
});

const app = express();
app.use(express.json());
app.use(pskGuard);

// Shared gateway for exchange instance lifecycle
const gateway = new ExchangeGateway();
const handlers = createHandlers(gateway);

// ── Routes (same contract as testudo-ccxt) ──
app.get("/health", handlers.handleHealth);
app.post("/balance", handlers.handleBalance);
app.post("/order", handlers.handleOrder);
app.post("/order/edit", handlers.handleEditOrder);
app.post("/order/cancel", handlers.handleCancelOrder);
app.post("/order/fetch", handlers.handleFetchOrder);
app.post("/trades/by-group", handlers.handleTradesByGroup);
app.post("/trades/since", handlers.handleTradesSince);
app.post("/orders/cancel-all", handlers.handleCancelAllOrders);
app.post("/orders/open", handlers.handleOpenOrders);
app.post("/position", handlers.handlePosition);
app.post("/leverage", handlers.handleLeverage);

const PORT = process.env.PORT || 3100;
const server = createServer(app);
const wss = new WebSocketServer({ noServer: true });

server.on("upgrade", (request, socket, head) => {
  const pathname = (request.url || "").split("?")[0];
  if (pathname !== "/ws/orders") {
    socket.write("HTTP/1.1 404 Not Found\r\n\r\n");
    socket.destroy();
    return;
  }
  if (!isPskConfigured()) {
    socket.write("HTTP/1.1 503 Service Unavailable\r\n\r\n");
    socket.destroy();
    return;
  }
  if (!isValidPsk(request.headers["x-internal-secret"])) {
    socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
    socket.destroy();
    return;
  }
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit("connection", ws, request);
  });
});

setupFillStreaming(wss, gateway);

// SEC-03: Warn at startup when PSK is missing (all non-health requests will be rejected)
if (!process.env.SIDECAR_PSK) {
  console.warn("WARNING: SIDECAR_PSK not set — all non-health requests will be rejected");
}

server.listen(PORT, () => {
  console.log(`testudo-cex listening on port ${PORT}`);
});

export { app, server, wss, gateway };
