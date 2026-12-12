/** @anchor api:cex:psk
 * @tags api */

import { timingSafeEqual } from "crypto";
import type { Request, Response, NextFunction } from "express";

const SIDECAR_PSK = process.env.SIDECAR_PSK;

export function isPskConfigured(): boolean {
  return Boolean(SIDECAR_PSK);
}

export function isValidPsk(header: string | string[] | undefined): boolean {
  if (!SIDECAR_PSK || typeof header !== "string") {
    return false;
  }
  const expected = Buffer.from(SIDECAR_PSK, "utf8");
  const actual = Buffer.from(header, "utf8");
  if (expected.length !== actual.length) {
    return false;
  }
  return timingSafeEqual(expected, actual);
}

export function pskGuard(req: Request, res: Response, next: NextFunction) {
  if (req.path === "/health") return next();

  if (!isPskConfigured()) {
    return res.status(503).json({ error: "PSK not configured" });
  }

  if (!isValidPsk(req.headers["x-internal-secret"])) {
    return res.status(401).json({ error: "unauthorized" });
  }
  next();
}
