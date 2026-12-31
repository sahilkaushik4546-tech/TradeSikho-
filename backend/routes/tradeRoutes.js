const express = require('express');
const { saveTrade, listTrades } = require('../controllers/tradeController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/trades', authenticateToken, saveTrade);
router.get('/trades', authenticateToken, listTrades);

module.exports = router;
