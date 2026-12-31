const crypto = require('crypto');
const { prisma } = require('../config/db');
const { PLAN_TIERS, normalizePlanTier, upgradeUserToPro, findUserById } = require('./userModel');

const ALLOWED_METHODS = ['UPI', 'DEBIT_CARD', 'CREDIT_CARD', 'NETBANKING'];
const DUMMY_REF_BLACKLIST = new Set(['test', 'dummy', 'fake', '1234', '123456', '12345678', 'null', 'undefined']);
const NETWORK_DROP_MESSAGE =
  'Network disconnected — No money was deducted from your account, or any pending hold will auto-reverse within 24 hrs';

function getGatewaySecret() {
  return process.env.PAYMENT_GATEWAY_SECRET || process.env.JWT_SECRET || 'tradesikho_secret_key_2026';
}

function computeGatewaySignature(orderId, transactionRef) {
  return crypto
    .createHmac('sha256', getGatewaySecret())
    .update(`${orderId}|${transactionRef}`)
    .digest('hex');
}

function isValidTransactionRef(ref) {
  if (!ref || typeof ref !== 'string') return false;
  const trimmed = ref.trim();
  if (trimmed.length < 8) return false;
  if (DUMMY_REF_BLACKLIST.has(trimmed.toLowerCase())) return false;
  return /^[A-Za-z0-9_-]+$/.test(trimmed);
}

function verifyGatewaySignature(orderId, transactionRef, gatewaySignature) {
  if (!gatewaySignature || typeof gatewaySignature !== 'string') return false;
  const expected = computeGatewaySignature(orderId, transactionRef);
  const sigBuf = Buffer.from(gatewaySignature.trim(), 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

function sanitizeMaskedDetail(raw) {
  if (!raw || typeof raw !== 'string' || !raw.trim()) return '****';
  const trimmed = raw.trim();
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length >= 12 && !trimmed.includes('*')) {
    return `****${digitsOnly.slice(-4)}`;
  }
  return trimmed.slice(0, 80);
}

/**
 * Creates an INITIATED payment order before checkout begins.
 */
async function initiatePayment({ userId, planTier }) {
  const normalized = normalizePlanTier(planTier);
  const plan = PLAN_TIERS[normalized];
  if (!plan) {
    throw new Error('Invalid planTier. Choose 1_month, 2_months, or 3_months.');
  }

  const orderId = `ORD_${Date.now()}_${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  return prisma.payment.create({
    data: {
      userId,
      orderId,
      planTier: plan.tier,
      amount: plan.priceInr,
      status: 'INITIATED',
    },
  });
}

/**
 * Completes a payment order ONLY after verifying transactionRef and HMAC gatewaySignature.
 * Rejects dummy/unverified requests and marks status FAILED without activating any subscription.
 */
async function completePayment({
  userId,
  orderId,
  transactionRef,
  gatewaySignature,
  paymentMethod,
  providerOrBank,
  maskedDetail,
  simulateNetworkDrop = false,
}) {
  const existing = await prisma.payment.findUnique({ where: { orderId } });
  if (!existing || existing.userId !== userId) {
    return { notFound: true };
  }

  if (existing.status === 'SUCCESS') {
    const currentUser = await findUserById(userId);
    return {
      alreadyCompleted: true,
      success: true,
      payment: existing,
      user: currentUser,
    };
  }

  const normalizedMethod = String(paymentMethod || 'UPI').trim().toUpperCase();
  const method = ALLOWED_METHODS.includes(normalizedMethod) ? normalizedMethod : 'UPI';
  const provider = String(providerOrBank || method).trim().slice(0, 80);
  const masked = sanitizeMaskedDetail(maskedDetail);

  if (simulateNetworkDrop) {
    const failedPayment = await prisma.payment.update({
      where: { orderId },
      data: {
        paymentMethod: method,
        providerOrBank: provider,
        maskedDetail: masked,
        status: 'FAILED_NETWORK',
        failureReason: NETWORK_DROP_MESSAGE,
      },
    });

    return {
      success: false,
      networkDrop: true,
      payment: failedPayment,
      message: NETWORK_DROP_MESSAGE,
    };
  }

  // Strict gateway signature & transaction reference verification
  if (!isValidTransactionRef(transactionRef) || !verifyGatewaySignature(orderId, transactionRef.trim(), gatewaySignature)) {
    const reason = 'Invalid payment gateway signature or unverified transaction reference.';
    const failedPayment = await prisma.payment.update({
      where: { orderId },
      data: {
        paymentMethod: method,
        providerOrBank: provider,
        maskedDetail: masked,
        status: 'FAILED',
        failureReason: reason,
      },
    });

    return {
      success: false,
      verificationFailed: true,
      payment: failedPayment,
      message: reason,
    };
  }

  const completedPayment = await prisma.payment.update({
    where: { orderId },
    data: {
      transactionRef: transactionRef.trim(),
      paymentMethod: method,
      providerOrBank: provider,
      maskedDetail: masked,
      status: 'SUCCESS',
      failureReason: null,
    },
  });

  const updatedUser = await upgradeUserToPro(userId, existing.planTier);

  return {
    success: true,
    payment: completedPayment,
    user: updatedUser,
  };
}

/**
 * Checks an INITIATED or FAILED_NETWORK payment by orderId so the user can safely resume.
 */
async function verifyPendingPayment({ userId, orderId }) {
  const payment = await prisma.payment.findUnique({ where: { orderId } });
  if (!payment || payment.userId !== userId) {
    return null;
  }

  const canResume = payment.status === 'INITIATED' || payment.status === 'FAILED_NETWORK';
  return {
    payment,
    canResume,
    message: canResume
      ? 'Order is pending/incomplete. You can safely retry without double-charging.'
      : `Order status is ${payment.status}.`,
  };
}

/**
 * Returns all payment records for the logged-in user with all display fields.
 */
async function getPaymentHistory(userId) {
  return prisma.payment.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      orderId: true,
      transactionRef: true,
      planTier: true,
      amount: true,
      paymentMethod: true,
      providerOrBank: true,
      maskedDetail: true,
      status: true,
      failureReason: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

module.exports = {
  ALLOWED_METHODS,
  NETWORK_DROP_MESSAGE,
  computeGatewaySignature,
  initiatePayment,
  completePayment,
  verifyPendingPayment,
  getPaymentHistory,
};
