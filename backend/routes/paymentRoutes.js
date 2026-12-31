const express = require('express');
const {
  initiatePaymentHandler,
  completePaymentHandler,
  verifyPendingPaymentHandler,
  getPaymentHistoryHandler,
} = require('../controllers/paymentController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/payments/initiate', authenticateToken, initiatePaymentHandler);
router.post('/payments/complete', authenticateToken, completePaymentHandler);
router.post('/payments/verify-pending', authenticateToken, verifyPendingPaymentHandler);
router.get('/payments/history', authenticateToken, getPaymentHistoryHandler);

module.exports = router;
