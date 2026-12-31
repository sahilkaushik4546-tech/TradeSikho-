const { prisma } = require('../config/db');
const { recordUserTradeActivity } = require('./userModel');

function toTradeResponse(t) {
  return {
    id: t.id,
    user_id: t.userId,
    strategy: t.strategy,
    direction: t.direction,
    entry_price: Number(t.entryPrice),
    stop_loss: Number(t.stopLoss),
    quantity: t.quantity,
    pnl: Number(t.pnl),
    is_win: t.isWin,
    created_at: t.createdAt,
  };
}

/**
 * Inserts a completed virtual trade via Prisma and updates user's daily trade count & balance.
 */
async function createTrade({ userId, strategy, direction, entryPrice, stopLoss, quantity, pnl, isWin }) {
  const created = await prisma.trade.create({
    data: {
      userId,
      strategy,
      direction,
      entryPrice,
      stopLoss,
      quantity,
      pnl,
      isWin,
    },
  });

  const updatedUser = await recordUserTradeActivity(userId, pnl);
  return { trade: toTradeResponse(created), user: updatedUser };
}

/**
 * Fetches a user's virtual trades via Prisma and computes overall and per-strategy win-rate stats.
 */
async function getTradesWithSummary(userId) {
  const rows = await prisma.trade.findMany({
    where: { userId },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });

  const trades = rows.map(toTradeResponse);
  const totalTrades = trades.length;
  const wins = trades.filter((t) => t.is_win).length;
  const winRate = totalTrades > 0 ? Number(((wins / totalTrades) * 100).toFixed(2)) : 0;

  const strategyMap = {};
  for (const t of trades) {
    const key = t.strategy || 'Unknown';
    if (!strategyMap[key]) {
      strategyMap[key] = { strategy: key, trades: 0, wins: 0, totalPnl: 0 };
    }
    strategyMap[key].trades += 1;
    if (t.is_win) strategyMap[key].wins += 1;
    strategyMap[key].totalPnl += Number(t.pnl || 0);
  }

  const strategies = Object.values(strategyMap).map((s) => ({
    ...s,
    winRate: Number(((s.wins / s.trades) * 100).toFixed(2)),
    totalPnl: Number(s.totalPnl.toFixed(2)),
  }));

  strategies.sort((a, b) => b.totalPnl - a.totalPnl || b.winRate - a.winRate);

  return {
    trades,
    summary: {
      totalTrades,
      winRate,
      bestStrategy: strategies.length > 0 ? strategies[0] : null,
      worstStrategy: strategies.length > 0 ? strategies[strategies.length - 1] : null,
    },
  };
}

module.exports = { createTrade, getTradesWithSummary };
