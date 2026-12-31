const SUPPORTED_SYMBOLS = {
  '^NSEI': { name: 'Nifty 50', minPrice: 22500, maxPrice: 24200, avgVolume: 280000 },
  '^NSEBANK': { name: 'Bank Nifty', minPrice: 48000, maxPrice: 52500, avgVolume: 190000 },
  'RELIANCE.NS': { name: 'Reliance Industries', minPrice: 1280, maxPrice: 1380, avgVolume: 6500000 },
  'TCS.NS': { name: 'Tata Consultancy Services', minPrice: 3900, maxPrice: 4200, avgVolume: 2200000 },
  'HDFCBANK.NS': { name: 'HDFC Bank', minPrice: 1650, maxPrice: 1780, avgVolume: 12000000 },
  'INFY.NS': { name: 'Infosys', minPrice: 1750, maxPrice: 1950, avgVolume: 6000000 },
  'ICICIBANK.NS': { name: 'ICICI Bank', minPrice: 1220, maxPrice: 1340, avgVolume: 9500000 },
  'SBIN.NS': { name: 'State Bank of India', minPrice: 780, maxPrice: 870, avgVolume: 14000000 },
  'TATAMOTORS.NS': { name: 'Tata Motors', minPrice: 740, maxPrice: 920, avgVolume: 11000000 },
  'BAJFINANCE.NS': { name: 'Bajaj Finance', minPrice: 6600, maxPrice: 7400, avgVolume: 1100000 },
  'BHARTIARTL.NS': { name: 'Bharti Airtel', minPrice: 1550, maxPrice: 1720, avgVolume: 5500000 },
  'ITC.NS': { name: 'ITC', minPrice: 460, maxPrice: 515, avgVolume: 15000000 },
  'LT.NS': { name: 'Larsen & Toubro', minPrice: 3450, maxPrice: 3800, avgVolume: 2100000 },
  'AXISBANK.NS': { name: 'Axis Bank', minPrice: 1120, maxPrice: 1240, avgVolume: 8200000 },
  'KOTAKBANK.NS': { name: 'Kotak Mahindra Bank', minPrice: 1720, maxPrice: 1880, avgVolume: 4800000 },
  'HINDUNILVR.NS': { name: 'Hindustan Unilever', minPrice: 2350, maxPrice: 2650, avgVolume: 1800000 },
  'MARUTI.NS': { name: 'Maruti Suzuki', minPrice: 11200, maxPrice: 12600, avgVolume: 450000 },
  'SUNPHARMA.NS': { name: 'Sun Pharma', minPrice: 1760, maxPrice: 1940, avgVolume: 2400000 },
  'TITAN.NS': { name: 'Titan Company', minPrice: 3200, maxPrice: 3580, avgVolume: 1300000 },
  'WIPRO.NS': { name: 'Wipro', minPrice: 280, maxPrice: 325, avgVolume: 7500000 },
  'ADANIENT.NS': { name: 'Adani Enterprises', minPrice: 2400, maxPrice: 2950, avgVolume: 2600000 },
  'TATASTEEL.NS': { name: 'Tata Steel', minPrice: 138, maxPrice: 165, avgVolume: 28000000 },
};

const INTERVAL_CONFIG = {
  '1d': { lookbackDays: 365, stepSeconds: 86400, volScale: 0.011 },
  '1h': { lookbackDays: 60, stepSeconds: 3600, volScale: 0.005 },
  '15m': { lookbackDays: 30, stepSeconds: 900, volScale: 0.0028 },
};

const INITIAL_CANDLES = 50;
const HIDDEN_CANDLES = 15;
const WINDOW_SIZE = INITIAL_CANDLES + HIDDEN_CANDLES;
const CHART_CACHE_TTL_MS = 15 * 60 * 1000;
const chartCache = new Map();

function getYahooClient() {
  const pkg = require('yahoo-finance2');
  const YahooFinance = pkg.default || pkg;
  if (typeof YahooFinance === 'function') {
    return new YahooFinance({ suppressNotices: ['yahooSurvey'] });
  }
  if (pkg.YahooFinance && typeof pkg.YahooFinance === 'function') {
    return new pkg.YahooFinance({ suppressNotices: ['yahooSurvey'] });
  }
  return YahooFinance;
}

async function fetchYahooCandles(symbol, interval) {
  const cfg = INTERVAL_CONFIG[interval];
  const period2 = new Date();
  const period1 = new Date(period2.getTime() - cfg.lookbackDays * 86400 * 1000);

  const yf = getYahooClient();
  const chartData = await yf.chart(symbol, {
    period1,
    period2,
    interval,
  });

  const quotes = chartData?.quotes || [];
  const valid = quotes
    .filter(
      (q) =>
        q &&
        q.date &&
        typeof q.open === 'number' &&
        typeof q.high === 'number' &&
        typeof q.low === 'number' &&
        typeof q.close === 'number'
    )
    .map((q) => ({
      time: Math.floor(new Date(q.date).getTime() / 1000),
      open: Number(q.open.toFixed(2)),
      high: Number(q.high.toFixed(2)),
      low: Number(q.low.toFixed(2)),
      close: Number(q.close.toFixed(2)),
      volume: q.volume || 0,
    }));

  if (valid.length < WINDOW_SIZE) {
    throw new Error(`Insufficient Yahoo Finance candles (${valid.length}) for ${symbol} (${interval})`);
  }

  return valid;
}

/**
 * Generates a realistic, symbol-specific 65-candle OHLCV fallback using real market patterns
 * (uptrend pullback, resistance breakout, double bottom, or support bounce).
 */
function generateSmartFallbackCandles(symbol, interval) {
  const meta = SUPPORTED_SYMBOLS[symbol] || SUPPORTED_SYMBOLS['RELIANCE.NS'];
  const cfg = INTERVAL_CONFIG[interval] || INTERVAL_CONFIG['1d'];
  const patterns = ['uptrend_pullback', 'resistance_breakout', 'double_bottom', 'support_bounce'];
  const pattern = patterns[Math.floor(Math.random() * patterns.length)];

  const midPrice = meta.minPrice + Math.random() * (meta.maxPrice - meta.minPrice);
  const stepSize = midPrice * cfg.volScale;
  const startUnix = Math.floor(Date.now() / 1000) - WINDOW_SIZE * cfg.stepSeconds;

  let price = midPrice;
  const candles = [];

  for (let i = 0; i < WINDOW_SIZE; i++) {
    let bias = 0;

    if (pattern === 'uptrend_pullback') {
      bias = i < 32 ? 0.35 : i < 46 ? -0.42 : 0.48;
    } else if (pattern === 'resistance_breakout') {
      bias = i < 45 ? (Math.sin(i * 0.45) * 0.25) : 0.55;
    } else if (pattern === 'double_bottom') {
      if (i < 16) bias = -0.45;
      else if (i < 26) bias = 0.35;
      else if (i < 38) bias = -0.35;
      else bias = 0.48;
    } else {
      bias = i < 24 ? -0.35 : i < 36 ? 0.05 : 0.4;
    }

    const noise = (Math.random() - 0.48) * 1.4;
    const change = (bias + noise) * stepSize;

    const open = Number(price.toFixed(2));
    const close = Number(Math.max(meta.minPrice * 0.85, open + change).toFixed(2));
    const upperWick = Math.random() * stepSize * 0.7;
    const lowerWick = Math.random() * stepSize * 0.7;
    const high = Number((Math.max(open, close) + upperWick).toFixed(2));
    const low = Number(Math.max(1, Math.min(open, close) - lowerWick).toFixed(2));
    const volume = Math.round(meta.avgVolume * (0.65 + Math.random() * 0.85));

    candles.push({
      time: startUnix + i * cfg.stepSeconds,
      open,
      high,
      low,
      close,
      volume,
    });

    price = close;
  }

  return { candles, pattern };
}

function formatIsoDate(unixSeconds) {
  return new Date(unixSeconds * 1000).toISOString().split('T')[0];
}

function maskCandles(candles, stepSeconds) {
  const syntheticBase = 1577836800;
  return candles.map((c, idx) => ({
    time: syntheticBase + idx * stepSeconds,
    open: c.open,
    high: c.high,
    low: c.low,
    close: c.close,
    volume: c.volume,
  }));
}

/**
 * Fetches a 65-candle historical scenario (50 initial + 15 hidden) for an NSE symbol.
 */
async function getChartScenario({ symbol, interval = '1d', blind = true } = {}) {
  const symbolKeys = Object.keys(SUPPORTED_SYMBOLS);
  const chosenSymbol =
    symbol && SUPPORTED_SYMBOLS[symbol]
      ? symbol
      : symbolKeys[Math.floor(Math.random() * symbolKeys.length)];

  const chosenInterval = INTERVAL_CONFIG[interval] ? interval : '1d';
  const stepSeconds = INTERVAL_CONFIG[chosenInterval].stepSeconds;
  const meta = SUPPORTED_SYMBOLS[chosenSymbol];

  let allCandles;
  let source = 'yahoo-finance';
  let fallbackPattern = null;
  const cacheKey = `${chosenSymbol}:${chosenInterval}`;
  const cached = chartCache.get(cacheKey);

  if (cached && Date.now() - cached.cachedAt < CHART_CACHE_TTL_MS) {
    allCandles = cached.candles;
    source = `${cached.source}-cached`;
    fallbackPattern = cached.fallbackPattern;
  } else {
    try {
      allCandles = await fetchYahooCandles(chosenSymbol, chosenInterval);
    } catch (error) {
      console.warn(`Yahoo Finance fallback triggered for ${chosenSymbol} (${chosenInterval}): ${error.message}`);
      source = 'smart-fallback';
      const fb = generateSmartFallbackCandles(chosenSymbol, chosenInterval);
      allCandles = fb.candles;
      fallbackPattern = fb.pattern;
    }

    if (chartCache.size >= 100) {
      const oldestKey = chartCache.keys().next().value;
      chartCache.delete(oldestKey);
    }
    chartCache.set(cacheKey, {
      candles: allCandles,
      source,
      fallbackPattern,
      cachedAt: Date.now(),
    });
  }

  const maxStart = Math.max(0, allCandles.length - WINDOW_SIZE);
  const startIdx = maxStart > 0 ? Math.floor(Math.random() * (maxStart + 1)) : 0;
  const windowCandles = allCandles.slice(startIdx, startIdx + WINDOW_SIZE);

  const stockLabel = `${chosenSymbol} • ${chosenInterval}`;
  const fullDisplayName = `${meta.name} (${chosenSymbol}) • ${chosenInterval}`;

  const reveal = {
    symbol: chosenSymbol,
    name: meta.name,
    displayName: fullDisplayName,
    label: stockLabel,
    interval: chosenInterval,
    startDate: formatIsoDate(windowCandles[0].time),
    endDate: formatIsoDate(windowCandles[windowCandles.length - 1].time),
    source,
    ...(fallbackPattern ? { pattern: fallbackPattern } : {}),
  };

  const outputCandles = blind ? maskCandles(windowCandles, stepSeconds) : windowCandles;

  return {
    blind: Boolean(blind),
    symbol: blind ? 'BLIND_CHART' : chosenSymbol,
    displayName: blind ? `Hidden NSE Stock • ${chosenInterval}` : fullDisplayName,
    label: blind ? `BLIND • ${chosenInterval}` : stockLabel,
    interval: chosenInterval,
    initialCandles: outputCandles.slice(0, INITIAL_CANDLES),
    hiddenCandles: outputCandles.slice(INITIAL_CANDLES, WINDOW_SIZE),
    reveal,
  };
}

module.exports = {
  SUPPORTED_SYMBOLS,
  INTERVAL_CONFIG,
  getChartScenario,
};
