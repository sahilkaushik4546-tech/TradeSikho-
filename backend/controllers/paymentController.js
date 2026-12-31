const { PLAN_TIERS, normalizePlanTier } = require('../models/userModel');
const {
  ALLOWED_METHODS,
  initiatePayment,
  completePayment,
  verifyPendingPayment,
  getPaymentHistory,
} = require('../models/paymentModel');
const { sendPaymentReceiptEmail } = require('../utils/emailService');

async function initiatePaymentHandler(req, res) {
  try {
    const body = req.body || {};
    const rawTier = body.planTier || body.plan_id || body.tier || '1_month';
    const planTier = normalizePlanTier(rawTier);

    if (!planTier || !PLAN_TIERS[planTier]) {
      return res.status(400).json({
        error: 'Invalid planTier. Choose 1_month, 2_months, or 3_months.',
      });
    }

    const payment = await initiatePayment({
      userId: req.user.id,
      planTier,
    });

    return res.status(201).json({
      orderId: payment.orderId,
      expectedAmount: payment.amount,
      payment,
    });
  } catch (error) {
    console.error('Error in POST /api/payments/initiate:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to initiate payment.' });
  }
}

async function completePaymentHandler(req, res) {
  try {
    const body = req.body || {};
    const orderId = body.orderId || body.order_id;
    const transactionRef = body.transactionRef || body.transaction_ref || body.razorpay_payment_id;
    const gatewaySignature = body.gatewaySignature || body.gateway_signature || body.razorpay_signature;
    const paymentMethod = String(body.paymentMethod || body.payment_method || 'UPI')
      .trim()
      .toUpperCase();
    const providerOrBank = body.providerOrBank || body.provider_or_bank || body.bank || paymentMethod;
    const maskedDetail = body.maskedDetail || body.masked_detail || '';
    const simulateNetworkDrop = Boolean(body.simulateNetworkDrop);

    if (!orderId || typeof orderId !== 'string') {
      return res.status(400).json({ error: 'orderId is required.' });
    }

    if (!ALLOWED_METHODS.includes(paymentMethod)) {
      return res.status(400).json({
        error: `Invalid paymentMethod. Allowed: ${ALLOWED_METHODS.join(', ')}`,
      });
    }

    const result = await completePayment({
      userId: req.user.id,
      orderId: orderId.trim(),
      transactionRef,
      gatewaySignature,
      paymentMethod,
      providerOrBank,
      maskedDetail,
      simulateNetworkDrop,
    });

    if (result.notFound) {
      return res.status(404).json({ error: 'Payment order not found.' });
    }

    if (!result.success) {
      if (result.networkDrop) {
        return res.status(503).json({
          error: 'FAILED_NETWORK',
          message: result.message,
          payment: result.payment,
        });
      }
      return res.status(400).json({
        error: 'PAYMENT_VERIFICATION_FAILED',
        message: result.message,
        payment: result.payment,
      });
    }

    if (!result.alreadyCompleted && result.user) {
      try {
        await sendPaymentReceiptEmail({
          name: result.user.name,
          email: result.user.email,
          payment: result.payment,
          planExpiresAt: result.user.plan_expires_at,
        });
      } catch (emailErr) {
        console.warn('Payment receipt email failed (non-blocking):', emailErr.message);
      }
    }

    return res.json({
      message: 'Payment verified and Pro plan activated.',
      payment: result.payment,
      user: result.user,
    });
  } catch (error) {
    console.error('Error in POST /api/payments/complete:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to complete payment.' });
  }
}

async function verifyPendingPaymentHandler(req, res) {
  try {
    const { orderId } = req.body || {};
    if (!orderId || typeof orderId !== 'string') {
      return res.status(400).json({ error: 'orderId is required.' });
    }

    const verification = await verifyPendingPayment({
      userId: req.user.id,
      orderId: orderId.trim(),
    });

    if (!verification) {
      return res.status(404).json({ error: 'Payment order not found.' });
    }

    return res.json(verification);
  } catch (error) {
    console.error('Error in POST /api/payments/verify-pending:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to verify payment.' });
  }
}

async function getPaymentHistoryHandler(req, res) {
  try {
    const payments = await getPaymentHistory(req.user.id);
    return res.json({ payments });
  } catch (error) {
    console.error('Error in GET /api/payments/history:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to fetch payment history.' });
  }
}

module.exports = {
  initiatePaymentHandler,
  completePaymentHandler,
  verifyPendingPaymentHandler,
  getPaymentHistoryHandler,
};
