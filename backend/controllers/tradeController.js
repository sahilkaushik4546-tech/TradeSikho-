const { createTrade, getTradesWithSummary } = require('../models/tradeModel');

const FREE_DAILY_TRADE_LIMIT = 5;
const FREE_LIMIT_RESPONSE = {
  error: 'FREE_LIMIT_REACHED',
  message: 'Unlock Test 2–4 & Unlimited Practice for ₹149!',
};

async function saveTrade(req, res) {
  try {
    if (req.user.role !== 'admin' && !req.user.is_pro && req.user.daily_trades_count >= FREE_DAILY_TRADE_LIMIT) {
      return res.status(403).json(FREE_LIMIT_RESPONSE);
    }

    const body = req.body || {};
    const strategy = body.strategy || body.logic;
    const direction = body.direction;
    const entryPrice = Number(body.entry_price ?? body.entryPrice);
    const stopLoss = Number(body.stop_loss ?? body.stopLoss);
    const quantity = parseInt(body.quantity, 10);
    const pnl = Number(body.pnl);
    const isWin =
      typeof (body.is_win ?? body.isWin) === 'boolean'
        ? body.is_win ?? body.isWin
        : pnl >= 0;

    if (
      !strategy ||
      !direction ||
      Number.isNaN(entryPrice) ||
      Number.isNaN(stopLoss) ||
      Number.isNaN(quantity) ||
      Number.isNaN(pnl)
    ) {
      return res.status(400).json({
        error: 'strategy, direction, entry_price, stop_loss, quantity, and pnl are required.',
      });
    }

    const result = await createTrade({
      userId: req.user.id,
      strategy,
      direction,
      entryPrice,
      stopLoss,
      quantity,
      pnl,
      isWin,
    });
    return res.status(201).json(result);
  } catch (error) {
    console.error('Error in POST /api/trades:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to save trade.' });
  }
}

async function listTrades(req, res) {
  try {
    const data = await getTradesWithSummary(req.user.id);
    return res.json(data);
  } catch (error) {
    console.error('Error in GET /api/trades:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to fetch trades.' });
  }
}

module.exports = { saveTrade, listTrades };
