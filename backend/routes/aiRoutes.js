const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { chatWithTutor } = require('../controllers/aiController');

const router = express.Router();

const aiChatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many AI Tutor requests. Please wait 15 minutes before asking again.',
  },
});

router.post('/chat', aiChatLimiter, chatWithTutor);

module.exports = router;
