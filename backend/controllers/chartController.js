const {
  SUPPORTED_SYMBOLS,
  INTERVAL_CONFIG,
  getChartScenario,
} = require('../models/chartModel');

async function fetchChartScenario(req, res) {
  try {
    const { symbol, interval = '1d', mode = 'replay', blind } = req.query || {};
    const normalizedSymbol = symbol ? String(symbol).trim().toUpperCase() : undefined;
    const normalizedMode = String(mode || 'replay').trim().toLowerCase();

    if (normalizedSymbol && normalizedSymbol !== 'RANDOM' && !SUPPORTED_SYMBOLS[normalizedSymbol]) {
      return res.status(400).json({
        error: `Unsupported symbol. Supported symbols: ${Object.keys(SUPPORTED_SYMBOLS).join(', ')}`,
      });
    }

    if (interval && !INTERVAL_CONFIG[interval]) {
      return res.status(400).json({
        error: `Unsupported interval. Supported intervals: ${Object.keys(INTERVAL_CONFIG).join(', ')}`,
      });
    }

    if (normalizedMode !== 'latest' && normalizedMode !== 'replay') {
      return res.status(400).json({
        error: "Invalid mode. Supported modes are 'latest' and 'replay'.",
      });
    }

    const isBlind =
      blind !== undefined ? blind !== 'false' && blind !== false : normalizedMode === 'replay';

    const scenario = await getChartScenario({
      symbol: normalizedSymbol === 'RANDOM' ? undefined : normalizedSymbol,
      interval,
      mode: normalizedMode,
      blind: isBlind,
    });

    return res.json(scenario);
  } catch (error) {
    console.error('Error in GET /api/charts/scenario:', error.message);
    return res.status(500).json({ error: error.message || 'Failed to load chart scenario.' });
  }
}

module.exports = { fetchChartScenario };
