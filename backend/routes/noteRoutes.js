const express = require('express');
const { fetchNote, saveNote } = require('../controllers/noteController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/notes', authenticateToken, fetchNote);
router.post('/notes', authenticateToken, saveNote);

module.exports = router;
