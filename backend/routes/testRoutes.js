const express = require('express');
const { listQuestions, submitTest, listTestResults } = require('../controllers/testController');
const { authenticateToken, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/questions', optionalAuth, listQuestions);
router.post('/tests/submit', authenticateToken, submitTest);
router.get('/test-results', authenticateToken, listTestResults);

module.exports = router;
