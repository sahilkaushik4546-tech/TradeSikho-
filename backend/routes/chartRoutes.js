const express = require('express');
const { fetchChartScenario } = require('../controllers/chartController');

const router = express.Router();

router.get('/charts/scenario', fetchChartScenario);

module.exports = router;
