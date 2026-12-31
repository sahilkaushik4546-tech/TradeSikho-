const bcrypt = require('bcryptjs');
const { prisma } = require('../config/db');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'tradesikho.admin@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'TradeSikho@Admin2026';

const PLAN_TIERS = {
  '1_month': { tier: '1_month', priceInr: 149, durationDays: 30 },
  '2_months': { tier: '2_months', priceInr: 269, durationDays: 60 },
  '3_months': { tier: '3_months', priceInr: 379, durationDays: 90 },
};

const PLAN_ACCESS = {
  free: { tests: [1], difficulties: ['easy'] },
  '1_month': { tests: [1, 2], difficulties: ['easy'] },
  '2_months': { tests: [1, 2, 3], difficulties: ['easy', 'medium'] },
  '3_months': { tests: [1, 2, 3, 4], difficulties: ['easy', 'medium', 'high'] },
};

function normalizePlanTier(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const key = raw.trim().toLowerCase();
  if (key === '1_month' || key === '1month' || key === 'monthly' || key === 'plan_1_month') {
    return '1_month';
  }
  if (key === '2_months' || key === '2months' || key === 'plan_2_months') {
    return '2_months';
  }
  if (key === '3_months' || key === '3months' || key === 'quarterly' || key === 'plan_3_months') {
    return '3_months';
  }
  return null;
}

function getEffectivePlanTier(user) {
  if (!user) return 'free';
  if (user.role === 'admin') return '3_months';
  if (!user.is_pro) return 'free';
  if (user.plan_expires_at && new Date(user.plan_expires_at) <= new Date()) {
    return 'free';
  }
  return normalizePlanTier(user.plan_tier) || '1_month';
}

function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role || 'user',
    auth_provider: user.authProvider,
    avatar_url: user.avatarUrl,
    is_pro: user.isPro,
    plan_tier: user.planTier,
    plan_expires_at: user.planExpiresAt,
    virtual_balance: Number(user.virtualBalance),
    daily_trades_count: user.dailyTradesCount,
    last_trade_date: user.lastTradeDate,
    created_at: user.createdAt,
  };
}

function isSameUtcDate(d1, d2) {
  return (
    d1.getUTCFullYear() === d2.getUTCFullYear() &&
    d1.getUTCMonth() === d2.getUTCMonth() &&
    d1.getUTCDate() === d2.getUTCDate()
  );
}

/**
 * Creates a new user and returns public profile fields.
 */
async function createUser({ name, email, passwordHash }) {
  const user = await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      passwordHash,
    },
  });
  return toPublicUser(user);
}

/**
 * Finds a user by email (includes password_hash for login verification).
 */
async function findUserByEmail(email) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });
  if (!user) return null;
  return {
    ...toPublicUser(user),
    password_hash: user.passwordHash,
  };
}

/**
 * Finds a user by ID and resets dailyTradesCount if lastTradeDate is before today.
 */
async function findUserById(id) {
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return null;

  const today = new Date();
  if (!existing.lastTradeDate || !isSameUtcDate(new Date(existing.lastTradeDate), today)) {
    const updated = await prisma.user.update({
      where: { id },
      data: {
        dailyTradesCount: 0,
        lastTradeDate: today,
      },
    });
    return toPublicUser(updated);
  }

  return toPublicUser(existing);
}

/**
 * Upgrades a user to a specific Pro subscription tier (1_month, 2_months, or 3_months).
 */
async function upgradeUserToPro(userId, tier = '1_month') {
  const normalizedTier = normalizePlanTier(tier);
  const plan = PLAN_TIERS[normalizedTier];
  if (!plan) {
    throw new Error(`Invalid tier: ${tier}. Valid tiers are 1_month, 2_months, 3_months.`);
  }

  const expiresAt = new Date(Date.now() + plan.durationDays * 86400 * 1000);
  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      isPro: true,
      planTier: plan.tier,
      planExpiresAt: expiresAt,
    },
  });
  return toPublicUser(updated);
}

/**
 * Increments daily trade counter and updates virtualBalance after a trade.
 */
async function recordUserTradeActivity(userId, pnl) {
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (!existing) return null;

  const today = new Date();
  const sameDay = existing.lastTradeDate && isSameUtcDate(new Date(existing.lastTradeDate), today);
  const nextCount = sameDay ? existing.dailyTradesCount + 1 : 1;
  const nextBalance = Number(existing.virtualBalance) + Number(pnl);

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      dailyTradesCount: nextCount,
      lastTradeDate: today,
      virtualBalance: nextBalance,
    },
  });
  return toPublicUser(updated);
}

/**
 * Saves exit feedback and permanently deletes a user and all associated records in a transaction.
 */
async function deleteUserAccount({ userId, userEmail, userName, reason, comments = null }) {
  return prisma.$transaction(async (tx) => {
    const feedback = await tx.feedback.create({
      data: {
        userEmail,
        userName: userName || 'Trader',
        reason,
        comments,
      },
    });

    await tx.trade.deleteMany({ where: { userId } });
    await tx.testResult.deleteMany({ where: { userId } });
    await tx.note.deleteMany({ where: { userId } });
    await tx.payment.deleteMany({ where: { userId } });
    await tx.user.delete({ where: { id: userId } });

    return feedback;
  });
}

/**
 * Finds an existing user by email or creates a new Google-authenticated user.
 */
async function findOrCreateGoogleUser({ email, name, avatarUrl = null }) {
  const normalizedEmail = email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (existing) {
    if (avatarUrl && existing.avatarUrl !== avatarUrl) {
      const updated = await prisma.user.update({
        where: { id: existing.id },
        data: { avatarUrl },
      });
      return { user: toPublicUser(updated), isNewUser: false };
    }
    return { user: toPublicUser(existing), isNewUser: false };
  }

  const created = await prisma.user.create({
    data: {
      name: name || 'Trader',
      email: normalizedEmail,
      passwordHash: null,
      authProvider: 'GOOGLE',
      avatarUrl,
    },
  });

  return { user: toPublicUser(created), isNewUser: true };
}

/**
 * Ensures the permanent Admin/Owner account exists with lifetime full access.
 */
async function ensureAdminSeed() {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const lifetimeExpiry = new Date('2099-12-31T23:59:59.000Z');

  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL.toLowerCase() },
    update: {
      role: 'admin',
      isPro: true,
      planTier: '3_months',
      planExpiresAt: lifetimeExpiry,
    },
    create: {
      name: 'TradeSikho Owner',
      email: ADMIN_EMAIL.toLowerCase(),
      passwordHash,
      authProvider: 'LOCAL',
      role: 'admin',
      isPro: true,
      planTier: '3_months',
      planExpiresAt: lifetimeExpiry,
      virtualBalance: 1000000,
    },
  });
}

module.exports = {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  PLAN_TIERS,
  PLAN_ACCESS,
  normalizePlanTier,
  getEffectivePlanTier,
  createUser,
  findUserByEmail,
  findUserById,
  upgradeUserToPro,
  recordUserTradeActivity,
  deleteUserAccount,
  findOrCreateGoogleUser,
  ensureAdminSeed,
};
