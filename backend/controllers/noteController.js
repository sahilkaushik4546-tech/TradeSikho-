const { getNote, upsertNote } = require('../models/noteModel');

async function fetchNote(req, res) {
  try {
    const note = await getNote(req.user.id);
    return res.json(note);
  } catch (error) {
    console.error('Error in GET /api/notes:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to fetch notes.' });
  }
}

async function saveNote(req, res) {
  try {
    const { content } = req.body || {};
    if (typeof content !== 'string') {
      return res.status(400).json({ error: 'content must be a string.' });
    }

    const note = await upsertNote(req.user.id, content);
    return res.json(note);
  } catch (error) {
    console.error('Error in POST /api/notes:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to save notes.' });
  }
}

module.exports = { fetchNote, saveNote };
