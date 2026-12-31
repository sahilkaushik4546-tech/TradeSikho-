const { getChapters, getChapterById } = require('../models/chapterModel');

async function listChapters(req, res) {
  try {
    const rawTestNum = req.query.testNumber;
    const testNumber =
      rawTestNum !== undefined && rawTestNum !== '' ? parseInt(rawTestNum, 10) : undefined;

    if (testNumber !== undefined && (Number.isNaN(testNumber) || testNumber < 1 || testNumber > 4)) {
      return res.status(400).json({ error: 'Invalid testNumber. Valid values are 1 to 4.' });
    }

    const chapters = await getChapters({ testNumber });
    return res.json({ chapters });
  } catch (error) {
    console.error('Error in GET /api/chapters:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to load chapters.' });
  }
}

async function getChapterDetail(req, res) {
  try {
    const chapter = await getChapterById(req.params.id);
    if (!chapter) {
      return res.status(404).json({ error: 'Chapter not found.' });
    }
    return res.json({ chapter });
  } catch (error) {
    console.error('Error in GET /api/chapters/:id:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to load chapter details.' });
  }
}

module.exports = { listChapters, getChapterDetail };
