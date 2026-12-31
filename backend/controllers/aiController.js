const { getTutorReply } = require('../models/aiModel');

async function chatWithTutor(req, res) {
  try {
    const { message, chartContext } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'A non-empty message is required.' });
    }

    const reply = await getTutorReply(message.trim(), chartContext);
    return res.json({ reply });
  } catch (error) {
    console.error('Error in POST /api/chat:', error.message);
    return res.status(500).json({
      error: error.message || 'Failed to generate AI tutor response.',
    });
  }
}

module.exports = { chatWithTutor };
