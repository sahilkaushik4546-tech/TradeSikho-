const SUPPORTED_SYMBOLS = {
  '^NSEI': { name: 'Nifty 50' },
  '^NSEBANK': { name: 'Bank Nifty' },
  'RELIANCE.NS': { name: 'Reliance Industries' },
  'TCS.NS': { name: 'Tata Consultancy Services' },
  'HDFCBANK.NS': { name: 'HDFC Bank' },
  'INFY.NS': { name: 'Infosys' },
  'ICICIBANK.NS': { name: 'ICICI Bank' },
  'SBIN.NS': { name: 'State Bank of India' },
  'TATAMOTORS.NS': { name: 'Tata Motors' },
  'BAJFINANCE.NS': { name: 'Bajaj Finance' },
  'BHARTIARTL.NS': { name: 'Bharti Airtel' },
  'ITC.NS': { name: 'ITC' },
  'LT.NS': { name: 'Larsen & Toubro' },
  'AXISBANK.NS': { name: 'Axis Bank' },
  'KOTAKBANK.NS': { name: 'Kotak Mahindra Bank' },
  'HINDUNILVR.NS': { name: 'Hindustan Unilever' },
  'MARUTI.NS': { name: 'Maruti Suzuki' },
  'SUNPHARMA.NS': { name: 'Sun Pharma' },
  'TITAN.NS': { name: 'Titan Company' },
  'WIPRO.NS': { name: 'Wipro' },
  'ADANIENT.NS': { name: 'Adani Enterprises' },
  'TATASTEEL.NS': { name: 'Tata Steel' },
};

const BLIND_RANDOM_SYMBOLS = [
  '^NSEI',
  '^NSEBANK',
  'RELIANCE.NS',
  'TCS.NS',
  'HDFCBANK.NS',
  'INFY.NS',
  'ICICIBANK.NS',
  'SBIN.NS',
  'TATAMOTORS.NS',
  'BAJFINANCE.NS',
];

function isBlindOrRandomSymbol(symbol) {
  if (symbol === undefined || symbol === null) return true;
  const normalized = String(symbol).trim().toUpperCase();
  return (
    !normalized ||
    normalized === 'BLIND' ||
    normalized === 'RANDOM' ||
    normalized === 'UNDEFINED' ||
    normalized === 'NULL'
  );
}

const INTERVAL_CONFIG = {
  '1d': { lookbackDays: 730, stepSeconds: 86400 },
  '1h': { lookbackDays: 120, stepSeconds: 3600 },
  '15m': { lookbackDays: 55, stepSeconds: 900 },
};

const LATEST_COUNT = 100;
const REPLAY_INITIAL_COUNT = 50;
const REPLAY_FUTURE_COUNT = 150;
const REPLAY_WINDOW_SIZE = REPLAY_INITIAL_COUNT + REPLAY_FUTURE_COUNT; // 200 real candles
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

async function fetchYahooCandles(symbol, interval, minRequired) {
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

  if (valid.length < minRequired) {
    throw new Error(
      `Insufficient real Yahoo Finance candles (${valid.length}/${minRequired}) for ${symbol} (${interval}).`
    );
  }

  return valid;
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
 * Fetches 100% real historical candles from Yahoo Finance (15-min RAM cached):
 * - mode='latest': most recent 100 real candles with exact timestamps, futureCandles: []
 * - mode='replay': random 200-candle real window (50 initialCandles + 150 futureCandles)
 */
async function getChartScenario({ symbol, interval = '1d', mode = 'replay', blind } = {}) {
  const isRandomRequest = isBlindOrRandomSymbol(symbol);
  const normalizedSymbol = !isRandomRequest ? String(symbol).trim().toUpperCase() : '';
  const chosenSymbol =
    !isRandomRequest && SUPPORTED_SYMBOLS[normalizedSymbol]
      ? normalizedSymbol
      : BLIND_RANDOM_SYMBOLS[Math.floor(Math.random() * BLIND_RANDOM_SYMBOLS.length)];

  const chosenInterval = INTERVAL_CONFIG[interval] ? interval : '1d';
  const chosenMode = mode === 'latest' ? 'latest' : 'replay';
  const isBlind =
    blind !== undefined ? Boolean(blind) : isRandomRequest || chosenMode === 'replay';
  const stepSeconds = INTERVAL_CONFIG[chosenInterval].stepSeconds;
  const meta = SUPPORTED_SYMBOLS[chosenSymbol];
  const minRequired = chosenMode === 'latest' ? LATEST_COUNT : REPLAY_WINDOW_SIZE;

  const cacheKey = `${chosenSymbol}:${chosenInterval}:${chosenMode}`;
  const cached = chartCache.get(cacheKey);
  let allCandles;
  let source = 'yahoo-finance';

  if (cached && Date.now() - cached.cachedAt < CHART_CACHE_TTL_MS) {
    allCandles = cached.candles;
    source = 'yahoo-finance-cached';
  } else {
    allCandles = await fetchYahooCandles(chosenSymbol, chosenInterval, minRequired);

    if (chartCache.size >= 100) {
      const oldestKey = chartCache.keys().next().value;
      chartCache.delete(oldestKey);
    }
    chartCache.set(cacheKey, {
      candles: allCandles,
      cachedAt: Date.now(),
    });
  }

  let initialReal;
  let futureReal;

  if (chosenMode === 'latest') {
    initialReal = allCandles.slice(-LATEST_COUNT);
    futureReal = [];
  } else {
    const maxStart = Math.max(0, allCandles.length - REPLAY_WINDOW_SIZE);
    const startIdx = maxStart > 0 ? Math.floor(Math.random() * (maxStart + 1)) : 0;
    const windowCandles = allCandles.slice(startIdx, startIdx + REPLAY_WINDOW_SIZE);
    initialReal = windowCandles.slice(0, REPLAY_INITIAL_COUNT);
    futureReal = windowCandles.slice(REPLAY_INITIAL_COUNT, REPLAY_WINDOW_SIZE);
  }

  const combinedReal = [...initialReal, ...futureReal];
  const stockLabel = `${chosenSymbol} • ${chosenInterval}`;
  const fullDisplayName = `${meta.name} (${chosenSymbol}) • ${chosenInterval}`;

  const reveal = {
    symbol: chosenSymbol,
    name: meta.name,
    displayName: fullDisplayName,
    label: stockLabel,
    interval: chosenInterval,
    mode: chosenMode,
    startDate: formatIsoDate(combinedReal[0].time),
    endDate: formatIsoDate(combinedReal[combinedReal.length - 1].time),
    source,
  };

  let initialCandles = initialReal;
  let futureCandles = futureReal;

  if (isBlind && chosenMode === 'replay') {
    const masked = maskCandles(combinedReal, stepSeconds);
    initialCandles = masked.slice(0, REPLAY_INITIAL_COUNT);
    futureCandles = masked.slice(REPLAY_INITIAL_COUNT, REPLAY_WINDOW_SIZE);
  }

  return {
    mode: chosenMode,
    blind: isBlind && chosenMode === 'replay',
    symbol: isBlind && chosenMode === 'replay' ? 'BLIND_CHART' : chosenSymbol,
    displayName:
      isBlind && chosenMode === 'replay'
        ? `Hidden NSE Stock • ${chosenInterval}`
        : fullDisplayName,
    label: isBlind && chosenMode === 'replay' ? `BLIND • ${chosenInterval}` : stockLabel,
    interval: chosenInterval,
    initialCandles,
    futureCandles,
    hiddenCandles: futureCandles,
    reveal,
  };
}

module.exports = {
  SUPPORTED_SYMBOLS,
  BLIND_RANDOM_SYMBOLS,
  INTERVAL_CONFIG,
  isBlindOrRandomSymbol,
  getChartScenario,
};
