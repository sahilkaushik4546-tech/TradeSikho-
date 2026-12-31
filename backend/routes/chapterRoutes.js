const express = require('express');
const { listChapters, getChapterDetail } = require('../controllers/chapterController');

const router = express.Router();

router.get('/chapters', listChapters);
router.get('/chapters/:id', getChapterDetail);

module.exports = router;
