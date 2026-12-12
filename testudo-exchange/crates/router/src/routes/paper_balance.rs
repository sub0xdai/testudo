//! Paper Trading Balance Routes
//!
//! Provides API endpoints for fetching and managing shadow/paper trading account balances.
//! These are virtual balances managed by the ShadowEngine for paper trading.

// @anchor exchange:router:paper_balance
// @tags api

use actix_web::{web, HttpResponse};
use serde::Serialize;

use crate::middleware::AuthenticatedUser;
use crate::policy::{Action, ActionContext};
use crate::routes::trade_management::{ApiResponse, TradeManagementState};

#[derive(Debug, Serialize)]
pub struct BalanceResponse {
    pub asset: String,
    pub available: String,
    pub locked: String,
}

pub async fn get_paper_balances(
    user: AuthenticatedUser,
    state: web::Data<TradeManagementState>,
) -> HttpResponse {
    if let Err(resp) = user.authorize_or_403(Action::AccountRead, &ActionContext::default()) {
        return resp;
    }
    let user_id = user.user_id;

    if !state.engine_handle.user_exists(user_id).await {
        let _ = state.engine_handle.init_user(user_id).await;
    }

    let balances = state.engine_handle.get_balances(user_id).await;

    let response: Vec<BalanceResponse> = balances
        .iter()
        .map(|b| BalanceResponse {
            asset: b.asset.clone(),
            available: b.available.to_string(),
            locked: b.reserved.to_string(),
        })
        .collect();

    HttpResponse::Ok().json(ApiResponse::success(response))
}

pub async fn reset_paper_balance(
    user: AuthenticatedUser,
    state: web::Data<TradeManagementState>,
) -> HttpResponse {
    if let Err(resp) = user.authorize_or_403(Action::Trade, &ActionContext::default()) {
        return resp;
    }
    let user_id = user.user_id;

    let _ = state.engine_handle.reset_user(user_id).await;

    let balances = state.engine_handle.get_balances(user_id).await;

    let response: Vec<BalanceResponse> = balances
        .iter()
        .map(|b| BalanceResponse {
            asset: b.asset.clone(),
            available: b.available.to_string(),
            locked: b.reserved.to_string(),
        })
        .collect();

    HttpResponse::Ok().json(serde_json::json!({
        "message": "Paper trading balance reset to 10,000 USDT",
        "balances": response
    }))
}
