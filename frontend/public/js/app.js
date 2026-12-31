/**
 * TradeSikho Workspace Logic
 * Handles:
 * 1. TradingView Lightweight Candlestick Chart (v4.1.0) with 50 visible + 5 hidden candles
 * 2. Trade Logic selector + beginner explanations
 * 3. BUY / SELL execution, 5-candle animated reveal, Stop-Loss check, P&L calculation
 * 4. Multitask Right Panel: AI Tutor Chat (ready for http://localhost:5000/api/chat),
 *    Quick Notes (localStorage), and Risk Calculator
 */

(function () {
  'use strict';

  // =========================================================================
  // 1. CONSTANTS & STATE
  // =========================================================================
  const INITIAL_BALANCE = 100000;
  const VISIBLE_CANDLE_COUNT = 50;
  const REVEAL_CANDLE_COUNT = 5;
  const NOTES_STORAGE_KEY = 'tradesikho_quick_notes';
  const TRADES_STORAGE_KEY = 'tradesikho_trade_history';
  const TOUR_STORAGE_KEY = 'tradesikho_tour_seen';
  const API_BASE = API_BASE_URL;
  const CHAT_API_URL = `${API_BASE}/api/chat`;
  const TRADES_API_URL = `${API_BASE}/api/trades`;
  const NOTES_API_URL = `${API_BASE}/api/notes`;
  const CHARTS_SCENARIO_API_URL = `${API_BASE}/api/charts/scenario`;

  function getCurrentLang() {
    return window.TradeSikhoAuth ? window.TradeSikhoAuth.getLanguage() : 'en';
  }

  function handleAuthFailure(response, parsedData = null) {
    if (typeof window.handleAuthFailure === 'function') {
      return window.handleAuthFailure(response, parsedData);
    }
    if (!response && !parsedData) return false;
    const msg = String(parsedData?.error || parsedData?.message || '').toLowerCase();
    const isUnauthorized =
      (response && response.status === 401) ||
      msg.includes('user not found or session expired') ||
      msg.includes('user not found') ||
      msg.includes('session expired');

    const hasToken = Boolean(localStorage.getItem('tradesikho_token') || localStorage.getItem('token'));
    if (isUnauthorized && hasToken) {
      localStorage.removeItem('tradesikho_token');
      localStorage.removeItem('tradesikho_user');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login.html';
      return true;
    }
    return false;
  }

  const WORKSPACE_COPY = {
    en: {
      logicOptions: {
        'Support Bounce': 'Support Bounce (Bounce from floor)',
        'Resistance Breakout': 'Resistance Breakout (Break ceiling)',
        Trendline: 'Trendline (Follow the trend)',
        'Moving Average': 'Moving Average (20 EMA support)',
      },
      logicExplanations: {
        'Support Bounce': 'Price is bouncing upward after testing a strong support floor.',
        'Resistance Breakout': 'Price is breaking above a resistance ceiling with strong momentum.',
        Trendline: 'Price is respecting a diagonal trendline and continuing in the trend direction.',
        'Moving Average': 'Price is finding support or rejection near its 20 EMA average line.',
      },
      aiSubtitle: 'English beginner-friendly help',
      aiWelcome:
        'Hello! I am your Trading Tutor. Ask any doubt while reading the chart—like Support, Resistance, or Stop-Loss—below or click the chips above!',
      aiChips: ['What is Support?', 'Where to put Stop-Loss?', 'How to spot a Breakout?'],
      aiReplies: {
        'What is Support?':
          'Support is a price zone where buyers step in and stop the price from falling further—just like a floor. When price touches support and forms a green candle, a bounce is more likely.',
        'Where to put Stop-Loss?':
          'In a BUY trade, place your Stop-Loss slightly below the recent swing low or support. In a SELL trade, place it slightly above the recent swing high or resistance. Never trade without a Stop-Loss!',
        'How to spot a Breakout?':
          'A valid breakout happens when a solid green candle closes above a strong resistance level (not just a wick). Always wait for the candle close to avoid fake breakouts.',
      },
      aiFallbackPrefix: (q) =>
        `Great question! Regarding "${q}", always check the overall trend and key support/resistance levels before entering, and keep your Stop-Loss fixed. (Backend offline — start the server on ${API_BASE} for full AI replies.)`,
      tourSteps: [
        {
          targetId: 'tour-chart-card',
          title: 'Chart & 20 EMA',
          desc: 'This is the live price chart. Green candle = price went up, Red = price went down, and the Blue line = 20 EMA trend.',
        },
        {
          targetId: 'tour-logic-sl-group',
          title: 'Logic & Stop-Loss',
          desc: 'Before taking a trade, choose your reason and click Auto Safe SL to protect against large losses.',
        },
        {
          targetId: 'tour-buy-sell-card',
          title: 'BUY & SELL Buttons',
          desc: 'If you think price will rise, click BUY (UP). If you think it will fall, click SELL (DOWN).',
        },
        {
          targetId: 'tour-right-panel',
          title: 'AI Tutor & Tools',
          desc: 'Have any doubt? Ask the AI Tutor here, write Quick Notes, or use the Risk Calculator.',
        },
      ],
    },
    hinglish: {
      logicOptions: {
        'Support Bounce': 'Support Bounce (Floor se upar)',
        'Resistance Breakout': 'Resistance Breakout (Ceiling todna)',
        Trendline: 'Trendline (Trend ke saath)',
        'Moving Average': 'Moving Average (20 EMA support)',
      },
      logicExplanations: {
        'Support Bounce': 'Price neeche ek strong floor (support) se takra kar wapas upar bounce kar raha hai.',
        'Resistance Breakout': 'Price upar ki ceiling (resistance) ko strong momentum ke saath tod kar naya move dikha raha hai.',
        Trendline: 'Price ek consistent diagonal trendline ko respect karte hue usi direction mein aage badh raha hai.',
        'Moving Average': 'Price apne average trend line (20 EMA) ke paas support ya rejection le raha hai.',
      },
      aiSubtitle: 'Hinglish beginner-friendly help',
      aiWelcome:
        'Namaste! Main aapka Trading Tutor hoon. Chart dekhte waqt koi bhi doubt ho—jaise Support, Resistance, ya Stop-Loss—neeche poochiye ya upar diye chips par click karein!',
      aiChips: ['Support kya hota hai?', 'Stop-loss kahan lagayein?', 'Breakout kaise pehchane?'],
      aiReplies: {
        'Support kya hota hai?':
          'Support ek aisa price zone hota hai jahan buyers active ho jaate hain aur price ko aur neeche girne se rokte hain—jaise ek floor. Jab price support par aakar green candle banata hai, toh bounce ka chance badhta hai.',
        'Stop-loss kahan lagayein?':
          'BUY trade mein Stop-Loss hamesha recent swing low ya support ke thoda neeche lagayein. SELL trade mein recent swing high ya resistance ke thoda upar. Kabhi bhi bina Stop-Loss ke trade na lein!',
        'Breakout kaise pehchane?':
          'Jab price kisi strong resistance level ke upar ek solid green candle close kare (sirf wick nahi), toh use valid breakout maante hain. Fake breakout se bachne ke liye candle close ka wait karein.',
      },
      aiFallbackPrefix: (q) =>
        `Great question! "${q}" ke baare mein basic rule yeh hai: hamesha trend aur support/resistance levels dekh kar entry lein, aur apna Stop-Loss pehle se fix rakhein. (AI Tutor backend offline hai — full AI response ke liye ${API_BASE} par backend server start karein.)`,
      tourSteps: [
        {
          targetId: 'tour-chart-card',
          title: 'Chart & 20 EMA',
          desc: 'Yeh live price chart hai. Green candle = price upar, Red = neeche, aur Blue line = 20 EMA trend.',
        },
        {
          targetId: 'tour-logic-sl-group',
          title: 'Logic & Stop-Loss',
          desc: 'Trade lene se pehle reason chunein aur Auto Safe SL dabayein taaki bada loss na ho.',
        },
        {
          targetId: 'tour-buy-sell-card',
          title: 'BUY & SELL Buttons',
          desc: 'Agar lagta hai price upar jayega toh BUY (UP) dabayein, neeche jayega toh SELL (DOWN).',
        },
        {
          targetId: 'tour-right-panel',
          title: 'AI Tutor & Tools',
          desc: 'Koi bhi doubt ho toh yahan Hinglish AI Tutor se poochhein, Notes likhein, ya Risk Calculator use karein.',
        },
      ],
    },
  };

  const state = {
    virtualBalance: INITIAL_BALANCE,
    chartNumber: 1,
    allCandles: [],       // 55 total candles (50 visible + 5 hidden)
    allEma: [],           // 20-period EMA points matching allCandles
    allVolumes: [],       // Volume histogram points matching allCandles
    visibleCount: VISIBLE_CANDLE_COUNT,
    initialVisibleCount: VISIBLE_CANDLE_COUNT,
    scenarioMeta: {
      symbol: 'BLIND',
      displayName: 'Blind Real Scenario 🎲',
      period: '',
      timeframe: '15m',
      isBlind: true,
      isReal: false,
    },
    tradeExecuted: false,
    isAnimating: false,
    isPlayingLive: false,
    playLiveTimer: null,
    activeTrade: null,
    entryPriceLine: null,
    slPriceLine: null,
    drawnPriceLines: [],
    lastTradeResult: null,
    tradeHistory: [],
    chart: null,
    candleSeries: null,
    emaSeries: null,
    volumeSeries: null,
  };

  // =========================================================================
  // 2. DOM ELEMENTS
  // =========================================================================
  const el = {
    virtualBalance: document.getElementById('virtual-balance'),
    resetBalanceBtn: document.getElementById('reset-balance-btn'),
    chartContainer: document.getElementById('chart-container'),
    chartSymbol: document.getElementById('chart-symbol'),
    chartPatternBadge: document.getElementById('chart-pattern-badge'),
    stockSelector: document.getElementById('stock-selector'),
    timeframeSelector: document.getElementById('timeframe-selector'),
    loadRealChartBtn: document.getElementById('load-real-chart-btn'),
    currentPriceDisplay: document.getElementById('current-price-display'),
    candleCountDisplay: document.getElementById('candle-count-display'),

    tradeLogicSelect: document.getElementById('trade-logic'),
    logicExplanation: document.getElementById('logic-explanation'),
    stopLossInput: document.getElementById('stop-loss-input'),
    autoSlBtn: document.getElementById('auto-sl-btn'),
    autoSlHint: document.getElementById('auto-sl-hint'),
    quantityInput: document.getElementById('quantity-input'),
    buyBtn: document.getElementById('buy-btn'),
    sellBtn: document.getElementById('sell-btn'),
    playLiveBtn: document.getElementById('play-live-btn'),
    nextChartBtn: document.getElementById('next-chart-btn'),
    markSupportBtn: document.getElementById('mark-support-btn'),
    markResistanceBtn: document.getElementById('mark-resistance-btn'),
    clearLinesBtn: document.getElementById('clear-lines-btn'),

    activePositionCard: document.getElementById('active-position-card'),
    activeDirectionBadge: document.getElementById('active-direction-badge'),
    activeEntryPrice: document.getElementById('active-entry-price'),
    activeLivePrice: document.getElementById('active-live-price'),
    activeFloatingPnl: document.getElementById('active-floating-pnl'),
    activeSlPrice: document.getElementById('active-sl-price'),
    closeTradeBtn: document.getElementById('close-trade-btn'),
    goldenRuleCard: document.getElementById('golden-rule-card'),

    moversGainersList: document.getElementById('movers-gainers-list'),
    moversLosersList: document.getElementById('movers-losers-list'),

    openGuideBtn: document.getElementById('open-guide-btn'),
    spotlightOverlay: document.getElementById('spotlight-overlay'),
    spotlightHighlight: document.getElementById('spotlight-highlight'),
    spotlightTooltip: document.getElementById('spotlight-tooltip'),
    spotlightStepBadge: document.getElementById('spotlight-step-badge'),
    spotlightTitle: document.getElementById('spotlight-title'),
    spotlightDesc: document.getElementById('spotlight-desc'),
    spotlightDots: document.getElementById('spotlight-dots'),
    spotlightNextBtn: document.getElementById('spotlight-next-btn'),
    spotlightSkipBtn: document.getElementById('spotlight-skip-btn'),

    feedbackEmpty: document.getElementById('feedback-empty'),
    feedbackResult: document.getElementById('feedback-result'),
    feedbackBadge: document.getElementById('feedback-badge'),
    feedbackSlStatus: document.getElementById('feedback-sl-status'),
    feedbackPnl: document.getElementById('feedback-pnl'),
    feedbackDirection: document.getElementById('feedback-direction'),
    feedbackEntry: document.getElementById('feedback-entry'),
    feedbackExit: document.getElementById('feedback-exit'),
    feedbackLogic: document.getElementById('feedback-logic'),
    feedbackReplayReveal: document.getElementById('feedback-replay-reveal'),
    feedbackExplanation: document.getElementById('feedback-explanation'),

    tabBtns: document.querySelectorAll('.tab-btn'),
    tabPanels: document.querySelectorAll('.tab-panel'),

    chatForm: document.getElementById('chat-form'),
    chatInput: document.getElementById('chat-input'),
    chatMessages: document.getElementById('chat-messages'),
    chatChips: document.querySelectorAll('.chat-chip'),

    notesTextarea: document.getElementById('quick-notes-textarea'),
    notesStatus: document.getElementById('notes-status'),
    clearNotesBtn: document.getElementById('clear-notes-btn'),

    statsTotalTrades: document.getElementById('stats-total-trades'),
    statsWinRate: document.getElementById('stats-win-rate'),
    statsBestStrategy: document.getElementById('stats-best-strategy'),
    statsWorstStrategy: document.getElementById('stats-worst-strategy'),
    statsSyncStatus: document.getElementById('stats-sync-status'),

    calcCapital: document.getElementById('calc-capital'),
    calcRiskPct: document.getElementById('calc-risk-pct'),
    calcSlPoints: document.getElementById('calc-sl-points'),
    calcRiskAmount: document.getElementById('calc-risk-amount'),
    calcSafeQty: document.getElementById('calc-safe-qty'),
  };

  // =========================================================================
  // 3. FORMATTING HELPERS
  // =========================================================================
  function formatINR(amount, showSign = false) {
    const absFormatted = Math.abs(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    if (showSign) {
      return `${amount >= 0 ? '+' : '-'}₹${absFormatted}`;
    }
    return `${amount < 0 ? '-' : ''}₹${absFormatted}`;
  }

  function updateBalanceDisplay() {
    el.virtualBalance.textContent = formatINR(state.virtualBalance);
    el.virtualBalance.classList.toggle('text-emerald-400', state.virtualBalance >= INITIAL_BALANCE);
    el.virtualBalance.classList.toggle('text-rose-400', state.virtualBalance < INITIAL_BALANCE);
  }

  // =========================================================================
  // 4. REALISTIC DUMMY CANDLE GENERATOR (50 VISIBLE + 5 FUTURE)
  // =========================================================================
  const SIM_BASE_PRICES = {
    '^NSEI': 24200,
    '^NSEBANK': 51500,
    'RELIANCE.NS': 2950,
    'TCS.NS': 4100,
    'HDFCBANK.NS': 1720,
    'INFY.NS': 1860,
    'ICICIBANK.NS': 1290,
    'SBIN.NS': 820,
    'TATAMOTORS.NS': 940,
    'BAJFINANCE.NS': 7100,
    'BHARTIARTL.NS': 1640,
    'ITC.NS': 495,
    'LT.NS': 3650,
    'AXISBANK.NS': 1180,
    'KOTAKBANK.NS': 1790,
    'HINDUNILVR.NS': 2540,
    'MARUTI.NS': 12400,
    'SUNPHARMA.NS': 1850,
    'TITAN.NS': 3450,
    'WIPRO.NS': 560,
    'ADANIENT.NS': 2980,
    'TATASTEEL.NS': 152,
  };

  function generateRealisticCandles(totalCount = 55, basePrice = 22000) {
    const candles = [];
    let price = basePrice * (0.985 + Math.random() * 0.03);
    const baseTime = Math.floor(Date.now() / 1000) - totalCount * 900;
    const trendBias = (Math.random() - 0.48) * (basePrice * 0.0006);

    for (let i = 0; i < totalCount; i++) {
      const time = baseTime + i * 900;
      const open = Number(price.toFixed(2));

      const volatility = Math.max(0.8, basePrice * 0.0014) * (0.7 + Math.random() * 0.8);
      const delta = (Math.random() - 0.49) * volatility * 2 + trendBias * 0.35;
      const close = Number(Math.max(10, open + delta).toFixed(2));

      const upperWick = Math.random() * (volatility * 0.65);
      const lowerWick = Math.random() * (volatility * 0.65);

      const high = Number((Math.max(open, close) + upperWick).toFixed(2));
      const low = Number(Math.max(5, Math.min(open, close) - lowerWick).toFixed(2));

      candles.push({ time, open, high, low, close });
      price = close;
    }

    return candles;
  }

  function calculateEMA(candles, period = 20) {
    if (!candles.length) return [];
    const k = 2 / (period + 1);
    const emaPoints = [];
    let ema = candles[0].close;

    for (let i = 0; i < candles.length; i++) {
      if (i > 0) {
        ema = candles[i].close * k + ema * (1 - k);
      }
      emaPoints.push({
        time: candles[i].time,
        value: Number(ema.toFixed(2)),
      });
    }

    return emaPoints;
  }

  function generateVolumeData(candles) {
    return candles.map((c) => {
      const bodySize = Math.abs(c.close - c.open);
      const baseVol = 1200 + Math.random() * 2500;
      const value =
        typeof c.volume === 'number' && c.volume > 0
          ? c.volume
          : Math.round(baseVol + bodySize * 65);
      const isUp = c.close >= c.open;

      return {
        time: c.time,
        value,
        color: isUp ? 'rgba(16, 185, 129, 0.45)' : 'rgba(244, 63, 94, 0.45)',
      };
    });
  }

  // =========================================================================
  // 5. TRADINGVIEW LIGHTWEIGHT CHART SETUP
  // =========================================================================
  function initChart() {
    if (!window.LightweightCharts) {
      el.chartContainer.innerHTML =
        '<div class="h-full flex items-center justify-center text-sm text-rose-400 p-4">Failed to load TradingView Lightweight Charts library. Check your internet connection.</div>';
      return;
    }

    state.chart = LightweightCharts.createChart(el.chartContainer, {
      layout: {
        background: { type: 'solid', color: '#020617' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: '#0f172a' },
        horzLines: { color: '#0f172a' },
      },
      crosshair: {
        mode: LightweightCharts.CrosshairMode.Normal,
      },
      rightPriceScale: {
        borderColor: '#1e293b',
        scaleMargins: {
          top: 0.08,
          bottom: 0.24,
        },
      },
      timeScale: {
        borderColor: '#1e293b',
        timeVisible: true,
        secondsVisible: false,
      },
      handleScroll: true,
      handleScale: true,
    });

    state.candleSeries = state.chart.addCandlestickSeries({
      upColor: '#10b981',
      downColor: '#f43f5e',
      borderDownColor: '#f43f5e',
      borderUpColor: '#10b981',
      wickDownColor: '#f43f5e',
      wickUpColor: '#10b981',
    });

    // 20-Period Exponential Moving Average (blue line)
    state.emaSeries = state.chart.addLineSeries({
      color: '#3b82f6',
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: true,
      title: '20 EMA',
    });

    // Volume Histogram at bottom 20% of the chart
    state.volumeSeries = state.chart.addHistogramSeries({
      priceFormat: { type: 'volume' },
      priceScaleId: '',
      priceLineVisible: false,
      lastValueVisible: false,
    });
    state.volumeSeries.priceScale().applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });

    // Keep chart responsive on window resize
    const resizeObserver = new ResizeObserver((entries) => {
      if (entries.length === 0 || !state.chart) return;
      const { width, height } = entries[0].contentRect;
      state.chart.applyOptions({ width, height });
    });
    resizeObserver.observe(el.chartContainer);
  }

  function applyChartData(candles, initialCount, meta) {
    state.allCandles = candles;
    state.allEma = calculateEMA(state.allCandles, 20);
    state.allVolumes = generateVolumeData(state.allCandles);
    state.initialVisibleCount = initialCount;
    state.visibleCount = initialCount;
    state.scenarioMeta = meta;
    state.tradeExecuted = false;
    state.activeTrade = null;
    clearTradePriceLines();
    clearDrawnLines();
    if (el.activePositionCard) el.activePositionCard.classList.add('hidden');

    const initialCandles = state.allCandles.slice(0, initialCount);
    const initialEma = state.allEma.slice(0, initialCount);
    const initialVolumes = state.allVolumes.slice(0, initialCount);

    if (state.candleSeries) {
      state.candleSeries.setData(initialCandles);
      if (state.emaSeries) state.emaSeries.setData(initialEma);
      if (state.volumeSeries) state.volumeSeries.setData(initialVolumes);
      state.chart.timeScale().fitContent();
    }

    const lastCandle = initialCandles[initialCandles.length - 1];
    if (el.chartSymbol) {
      el.chartSymbol.textContent = meta.isBlind
        ? `Blind Real Scenario 🎲 • ${meta.timeframe}`
        : `${meta.displayName || meta.symbol} • ${meta.timeframe}`;
    }
    el.chartPatternBadge.textContent = meta.isReal
      ? meta.isBlind
        ? `Hidden Stock #${state.chartNumber}`
        : `${meta.period || 'Real Market'} • #${state.chartNumber}`
      : `Simulated #${state.chartNumber}`;

    el.currentPriceDisplay.textContent = formatINR(lastCandle.close);
    el.candleCountDisplay.textContent = `${initialCount} / ${state.allCandles.length}`;

    // Auto-suggest a sensible Stop-Loss ~1.5% below current price
    const suggestedSlOffset = Math.max(5, Number((lastCandle.close * 0.015).toFixed(1)));
    el.stopLossInput.value = (lastCandle.close - suggestedSlOffset).toFixed(1);

    // Enable trade buttons and reset feedback box
    el.buyBtn.disabled = false;
    el.sellBtn.disabled = false;
    el.feedbackEmpty.classList.remove('hidden');
    el.feedbackResult.classList.add('hidden');
    if (el.feedbackReplayReveal) {
      el.feedbackReplayReveal.classList.add('hidden');
      el.feedbackReplayReveal.textContent = '';
    }
  }

  function stopPlayLive() {
    if (state.playLiveTimer) {
      clearInterval(state.playLiveTimer);
      state.playLiveTimer = null;
    }
    state.isPlayingLive = false;
    if (el.playLiveBtn) {
      el.playLiveBtn.textContent = '▶ Play Live';
      el.playLiveBtn.classList.remove('bg-amber-500/20', 'text-amber-300', 'border-amber-500/40');
      el.playLiveBtn.classList.add('bg-emerald-500/15', 'text-emerald-300', 'border-emerald-500/30');
    }
  }

  function appendLiveTickCandle() {
    const lastCandle = state.allCandles[state.allCandles.length - 1];
    if (!lastCandle) return;

    const lastEma = state.allEma[state.allEma.length - 1]?.value ?? lastCandle.close;
    const stepSeconds =
      state.allCandles.length >= 2 &&
      typeof lastCandle.time === 'number' &&
      typeof state.allCandles[state.allCandles.length - 2].time === 'number'
        ? Math.max(60, lastCandle.time - state.allCandles[state.allCandles.length - 2].time)
        : 900;

    const nextTime =
      typeof lastCandle.time === 'number'
        ? lastCandle.time + stepSeconds
        : Math.floor(Date.now() / 1000) + state.allCandles.length * 900;

    const open = Number(lastCandle.close.toFixed(2));
    const volatility = Math.max(0.8, open * 0.0014) * (0.6 + Math.random() * 0.9);
    const close = Number(Math.max(5, open + (Math.random() - 0.49) * volatility * 2).toFixed(2));
    const high = Number((Math.max(open, close) + Math.random() * volatility * 0.6).toFixed(2));
    const low = Number(Math.max(5, Math.min(open, close) - Math.random() * volatility * 0.6).toFixed(2));

    const newCandle = { time: nextTime, open, high, low, close };
    const k = 2 / (20 + 1);
    const nextEma = { time: nextTime, value: Number((close * k + lastEma * (1 - k)).toFixed(2)) };
    const nextVol = {
      time: nextTime,
      value: Math.round(1200 + Math.random() * 2500 + Math.abs(close - open) * 65),
      color: close >= open ? 'rgba(16, 185, 129, 0.45)' : 'rgba(244, 63, 94, 0.45)',
    };

    state.allCandles.push(newCandle);
    state.allEma.push(nextEma);
    state.allVolumes.push(nextVol);
  }

  function clearDrawnLines() {
    if (state.candleSeries && state.drawnPriceLines.length > 0) {
      state.drawnPriceLines.forEach((line) => {
        try {
          state.candleSeries.removePriceLine(line);
        } catch (_) {}
      });
    }
    state.drawnPriceLines = [];
  }

  function markSupportResistanceLine(type) {
    if (!state.candleSeries || !window.LightweightCharts) return;
    const currentCandle = state.allCandles[state.visibleCount - 1];
    const refPrice = currentCandle ? currentCandle.close : 22000;
    const isSupport = type === 'support';
    const suggested = isSupport
      ? Number((refPrice * 0.985).toFixed(2))
      : Number((refPrice * 1.015).toFixed(2));

    const label = isSupport ? 'Support (Green Line)' : 'Resistance (Amber Line)';
    const input = window.prompt(`Enter ${label} price level:`, String(suggested));
    if (input === null) return;

    const price = parseFloat(input);
    if (Number.isNaN(price) || price <= 0) {
      alert('Please enter a valid positive price level.');
      return;
    }

    const line = state.candleSeries.createPriceLine({
      price,
      color: isSupport ? '#10b981' : '#f59e0b',
      lineWidth: 2,
      lineStyle: LightweightCharts.LineStyle.Dashed,
      axisLabelVisible: true,
      title: isSupport ? 'SUPPORT' : 'RESISTANCE',
    });
    state.drawnPriceLines.push(line);
  }

  function clearTradePriceLines() {
    if (state.candleSeries) {
      if (state.entryPriceLine) {
        state.candleSeries.removePriceLine(state.entryPriceLine);
        state.entryPriceLine = null;
      }
      if (state.slPriceLine) {
        state.candleSeries.removePriceLine(state.slPriceLine);
        state.slPriceLine = null;
      }
    }
  }

  function startPlayLiveLoop(intervalMs = 1100) {
    if (state.playLiveTimer) clearInterval(state.playLiveTimer);
    state.isPlayingLive = true;
    if (el.playLiveBtn) {
      el.playLiveBtn.textContent = '⏸ Pause';
      el.playLiveBtn.classList.remove('bg-emerald-500/15', 'text-emerald-300', 'border-emerald-500/30');
      el.playLiveBtn.classList.add('bg-amber-500/20', 'text-amber-300', 'border-amber-500/40');
    }

    state.playLiveTimer = setInterval(() => {
      if (state.visibleCount >= state.allCandles.length) {
        appendLiveTickCandle();
      }

      const idx = state.visibleCount;
      const nextCandle = state.allCandles[idx];
      if (!nextCandle) return;

      if (state.candleSeries) state.candleSeries.update(nextCandle);
      if (state.emaSeries && state.allEma[idx]) state.emaSeries.update(state.allEma[idx]);
      if (state.volumeSeries && state.allVolumes[idx]) state.volumeSeries.update(state.allVolumes[idx]);
      if (state.chart) state.chart.timeScale().scrollToRealTime();

      state.visibleCount += 1;
      el.currentPriceDisplay.textContent = formatINR(nextCandle.close);
      el.candleCountDisplay.textContent = `${state.visibleCount} / ${state.allCandles.length}`;

      if (state.activeTrade) {
        updateActiveTradeTick(nextCandle);
      }
    }, intervalMs);
  }

  function togglePlayLive() {
    if (state.isPlayingLive) {
      stopPlayLive();
      return;
    }
    startPlayLiveLoop(1200);
  }

  function loadSimulatedFallback(timeframe, selectedSymbol = 'BLIND', selectedLabel = 'NIFTY50-SIM') {
    const isBlind = selectedSymbol === 'BLIND';
    const basePrice = SIM_BASE_PRICES[selectedSymbol] || 22000;
    const candles = generateRealisticCandles(VISIBLE_CANDLE_COUNT + REVEAL_CANDLE_COUNT, basePrice);
    applyChartData(candles, VISIBLE_CANDLE_COUNT, {
      symbol: isBlind ? 'SIM' : selectedSymbol,
      displayName: isBlind ? 'Blind Real Scenario 🎲' : selectedLabel,
      period: 'Simulated',
      timeframe,
      isBlind,
      isReal: false,
    });
  }

  async function loadRealChart(incrementCounter = false) {
    if (state.isAnimating) return;
    stopPlayLive();
    if (incrementCounter) state.chartNumber += 1;

    const selectedSymbol = el.stockSelector ? el.stockSelector.value : 'BLIND';
    const selectedLabel =
      el.stockSelector && el.stockSelector.selectedIndex >= 0
        ? el.stockSelector.options[el.stockSelector.selectedIndex].text
        : selectedSymbol;
    const timeframe = el.timeframeSelector ? el.timeframeSelector.value : '15m';
    const isBlind = selectedSymbol === 'BLIND';

    if (el.loadRealChartBtn) {
      el.loadRealChartBtn.disabled = true;
      el.loadRealChartBtn.textContent = 'Loading...';
    }
    if (el.chartSymbol) {
      el.chartSymbol.textContent = isBlind
        ? `Blind Real Scenario 🎲 • ${timeframe}`
        : `${selectedLabel} • ${timeframe}`;
    }
    if (el.chartPatternBadge) {
      el.chartPatternBadge.textContent = 'Fetching chart...';
    }

    try {
      const Auth = window.TradeSikhoAuth;
      const params = new URLSearchParams({ symbol: selectedSymbol, timeframe });
      const res = await fetch(`${CHARTS_SCENARIO_API_URL}?${params.toString()}`, {
        headers: Auth ? Auth.getAuthHeaders() : {},
      });

      const data = await res.json().catch(() => ({}));
      if (handleAuthFailure(res, data)) return;

      if (Auth && Auth.isFreeLimitResponse(res, data)) {
        Auth.openProModal(data.error || data.message || 'Unlock TradeSikho Pro for ₹149 to access unlimited real market charts!');
        loadSimulatedFallback(timeframe, selectedSymbol, selectedLabel);
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || data.message || `HTTP ${res.status}`);
      }

      // Support either { candles: [...] } or { initialCandles: [...], futureCandles: [...] }
      let combinedCandles = [];
      let initialCount = VISIBLE_CANDLE_COUNT;

      if (Array.isArray(data.initialCandles) && Array.isArray(data.futureCandles)) {
        combinedCandles = [...data.initialCandles, ...data.futureCandles];
        initialCount = data.initialCandles.length;
      } else if (Array.isArray(data.candles)) {
        combinedCandles = data.candles;
        initialCount = Math.min(VISIBLE_CANDLE_COUNT, Math.max(1, combinedCandles.length - 5));
      }

      if (combinedCandles.length < 10) {
        throw new Error('Insufficient candle data returned from backend.');
      }

      const normalized = combinedCandles.map((c) => ({
        time: c.time,
        open: Number(c.open),
        high: Number(c.high),
        low: Number(c.low),
        close: Number(c.close),
        volume: c.volume !== undefined ? Number(c.volume) : 0,
      }));

      applyChartData(normalized, initialCount, {
        symbol: data.symbol || selectedSymbol,
        displayName: isBlind ? 'Blind Real Scenario 🎲' : (data.stockName || data.name || selectedLabel),
        period: data.period || data.dateRange || data.dateLabel || '',
        timeframe: data.timeframe || timeframe,
        isBlind,
        isReal: true,
      });
    } catch (_) {
      // Graceful fallback if backend /api/charts/scenario is offline
      loadSimulatedFallback(timeframe, selectedSymbol, selectedLabel);
    } finally {
      if (el.loadRealChartBtn) {
        el.loadRealChartBtn.disabled = false;
        el.loadRealChartBtn.textContent = 'Load Real Chart';
      }
    }
  }

  // =========================================================================
  // 6. TRADE EXECUTION, 5-CANDLE ANIMATION & P&L MATH
  // =========================================================================
  function evaluateTrade(direction, entryPrice, stopLoss, quantity, futureCandles) {
    let exitPrice = futureCandles[futureCandles.length - 1].close;
    let stopLossHit = false;
    let exitCandleIndex = futureCandles.length;

    // Check candle-by-candle if Stop-Loss was triggered
    for (let i = 0; i < futureCandles.length; i++) {
      const c = futureCandles[i];
      if (direction === 'BUY' && c.low <= stopLoss) {
        exitPrice = stopLoss;
        stopLossHit = true;
        exitCandleIndex = i + 1;
        break;
      }
      if (direction === 'SELL' && c.high >= stopLoss) {
        exitPrice = stopLoss;
        stopLossHit = true;
        exitCandleIndex = i + 1;
        break;
      }
    }

    const priceDiff = direction === 'BUY' ? exitPrice - entryPrice : entryPrice - exitPrice;
    const pnl = Number((priceDiff * quantity).toFixed(2));

    return { exitPrice, stopLossHit, exitCandleIndex, pnl };
  }

  function buildTradeExplanation(direction, logic, result, entryPrice) {
    const { exitPrice, stopLossHit, exitCandleIndex, pnl } = result;
    const won = pnl > 0;
    const isEn = getCurrentLang() === 'en';

    if (isEn) {
      if (stopLossHit) {
        return `Your Stop-Loss was triggered on candle #${exitCandleIndex} (Exit: ${formatINR(exitPrice)}). Price moved ${
          direction === 'BUY' ? 'down' : 'up'
        } against your ${logic} setup. Using a Stop-Loss kept your loss controlled—great risk discipline!`;
      }
      if (won) {
        return `Well done! Your ${direction} (${logic}) setup worked. From entry ${formatINR(entryPrice)}, price moved to ${formatINR(exitPrice)} over ${result.totalRevealed} candles, booking a virtual profit of ${formatINR(pnl, true)}.`;
      }
      return `The market moved against your ${direction} (${logic}) view. Entry was ${formatINR(entryPrice)} and exit was ${formatINR(exitPrice)}. Review whether the setup had clear confirmation before entry.`;
    }

    if (stopLossHit) {
      return `Aapka Stop-Loss candle #${exitCandleIndex} par hit ho gaya (Exit: ${formatINR(exitPrice)}). ${
        direction === 'BUY' ? 'Price neeche chala gaya' : 'Price upar chala gaya'
      } aur aapke ${logic} setup ke against move hua. Stop-Loss lagane ki wajah se aapka loss control mein raha—yahi disciplined risk management hai!`;
    }

    if (won) {
      return `Badhai ho! Aapka ${direction} (${logic}) setup sahi raha. Entry ${formatINR(entryPrice)} se price next ${result.totalRevealed} candles mein ${formatINR(exitPrice)} tak pahuncha, jisse aapko ${formatINR(pnl, true)} ka virtual profit hua.`;
    }

    return `Is baar market aapke ${direction} (${logic}) view ke opposite gaya. Entry ${formatINR(entryPrice)} thi aur ${result.totalRevealed}th candle ${formatINR(exitPrice)} par close hui. Loss wale trades se seekhein ki kya setup clear tha ya confirmation ka wait karna chahiye tha.`;
  }

  function updateActiveTradeTick(candle) {
    const trade = state.activeTrade;
    if (!trade) return;

    trade.candlesElapsed += 1;
    const livePrice = candle.close;
    const diff = trade.direction === 'BUY' ? livePrice - trade.entryPrice : trade.entryPrice - livePrice;
    const floatingPnl = Number((diff * trade.quantity).toFixed(2));

    if (el.activeLivePrice) el.activeLivePrice.textContent = formatINR(livePrice);
    if (el.activeFloatingPnl) {
      el.activeFloatingPnl.textContent = formatINR(floatingPnl, true);
      el.activeFloatingPnl.className = `text-sm sm:text-base font-extrabold tabular-nums ${
        floatingPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
      }`;
    }

    // Auto-close if Stop-Loss is hit on this live candle
    if (trade.direction === 'BUY' && candle.low <= trade.stopLoss) {
      closeActiveTrade(trade.stopLoss, true);
    } else if (trade.direction === 'SELL' && candle.high >= trade.stopLoss) {
      closeActiveTrade(trade.stopLoss, true);
    }
  }

  function closeActiveTrade(forcedExitPrice = null, stopLossHit = false) {
    const trade = state.activeTrade;
    if (!trade) return;

    const currentCandle = state.allCandles[state.visibleCount - 1];
    const exitPrice = forcedExitPrice !== null ? forcedExitPrice : (currentCandle ? currentCandle.close : trade.entryPrice);
    const diff = trade.direction === 'BUY' ? exitPrice - trade.entryPrice : trade.entryPrice - exitPrice;
    const pnl = Number((diff * trade.quantity).toFixed(2));

    const result = {
      exitPrice,
      stopLossHit,
      exitCandleIndex: trade.candlesElapsed || 1,
      totalRevealed: trade.candlesElapsed || 1,
      pnl,
    };

    state.activeTrade = null;
    state.tradeExecuted = false;
    clearTradePriceLines();

    if (el.activePositionCard) el.activePositionCard.classList.add('hidden');
    el.buyBtn.disabled = false;
    el.sellBtn.disabled = false;
    el.nextChartBtn.disabled = false;
    if (el.playLiveBtn) el.playLiveBtn.disabled = false;
    if (el.loadRealChartBtn) el.loadRealChartBtn.disabled = false;

    state.lastTradeResult = {
      direction: trade.direction,
      logic: trade.logic,
      entryPrice: trade.entryPrice,
      exitPrice: result.exitPrice,
      stopLoss: trade.stopLoss,
      quantity: trade.quantity,
      pnl: result.pnl,
      stopLossHit: result.stopLossHit,
      won: result.pnl > 0,
      symbol: state.scenarioMeta.symbol,
      timeframe: state.scenarioMeta.timeframe,
      timestamp: new Date().toISOString(),
    };
    state.virtualBalance = Number((state.virtualBalance + result.pnl).toFixed(2));
    updateBalanceDisplay();

    renderTradeFeedback(trade.direction, trade.logic, trade.entryPrice, result);
    saveTradeAndRefreshStats(state.lastTradeResult);
  }

  function executeTrade(direction) {
    if (state.activeTrade) return;

    // Require login before executing any BUY or SELL trade
    const Auth = window.TradeSikhoAuth;
    const token = (Auth && Auth.getToken()) || localStorage.getItem('tradesikho_token');
    if (!token) {
      if (Auth && Auth.showToast) {
        Auth.showToast('Please login or register to place BUY / SELL practice trades.', true);
      } else {
        alert('Please login or register to place BUY / SELL practice trades.');
      }
      if (Auth && Auth.openAuthModal) {
        Auth.openAuthModal();
      }
      return;
    }

    const startCount = state.visibleCount || state.initialVisibleCount || VISIBLE_CANDLE_COUNT;
    const currentCandle = state.allCandles[startCount - 1];
    if (!currentCandle) return;

    const entryPrice = currentCandle.close;
    const stopLoss = parseFloat(el.stopLossInput.value);
    const quantity = parseInt(el.quantityInput.value, 10);
    const logic = el.tradeLogicSelect.value;

    // Basic beginner-friendly validation
    if (Number.isNaN(quantity) || quantity <= 0) {
      alert('Please enter a valid Quantity (at least 1).');
      return;
    }
    if (Number.isNaN(stopLoss) || stopLoss <= 0) {
      alert('Please enter a valid Stop-Loss price.');
      return;
    }
    if (direction === 'BUY' && stopLoss >= entryPrice) {
      alert(`For a BUY trade, Stop-Loss must be BELOW the current price (${formatINR(entryPrice)}).`);
      return;
    }
    if (direction === 'SELL' && stopLoss <= entryPrice) {
      alert(`For a SELL trade, Stop-Loss must be ABOVE the current price (${formatINR(entryPrice)}).`);
      return;
    }

    clearTradePriceLines();

    // Draw Entry Price Line (Blue) and Stop-Loss Line (Red) directly on the chart
    if (state.candleSeries && window.LightweightCharts) {
      state.entryPriceLine = state.candleSeries.createPriceLine({
        price: entryPrice,
        color: '#3b82f6',
        lineWidth: 2,
        lineStyle: LightweightCharts.LineStyle.Solid,
        axisLabelVisible: true,
        title: `ENTRY (${direction})`,
      });

      state.slPriceLine = state.candleSeries.createPriceLine({
        price: stopLoss,
        color: '#f43f5e',
        lineWidth: 2,
        lineStyle: LightweightCharts.LineStyle.Dashed,
        axisLabelVisible: true,
        title: 'STOP-LOSS',
      });
    }

    state.activeTrade = {
      direction,
      logic,
      entryPrice,
      stopLoss,
      quantity,
      candlesElapsed: 0,
    };

    // Disable double entry while position is open, keep chart live!
    el.buyBtn.disabled = true;
    el.sellBtn.disabled = true;
    el.feedbackEmpty.classList.add('hidden');
    el.feedbackResult.classList.add('hidden');
    if (el.goldenRuleCard) el.goldenRuleCard.classList.add('hidden');

    if (el.activePositionCard) {
      el.activePositionCard.classList.remove('hidden');
      el.activeDirectionBadge.textContent = `${direction === 'BUY' ? 'BUY (UP)' : 'SELL (DOWN)'} • ${logic}`;
      el.activeDirectionBadge.className =
        direction === 'BUY'
          ? 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
          : 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30';
      el.activeEntryPrice.textContent = formatINR(entryPrice);
      el.activeLivePrice.textContent = formatINR(entryPrice);
      el.activeFloatingPnl.textContent = '+₹0';
      el.activeFloatingPnl.className = 'text-sm sm:text-base font-extrabold text-emerald-400 tabular-nums';
      el.activeSlPrice.textContent = formatINR(stopLoss);
    }

    // Keep candles moving live so the user can watch price action unfold
    if (!state.isPlayingLive) {
      startPlayLiveLoop(1000);
    }
  }

  function renderTradeFeedback(direction, logic, entryPrice, result) {
    const won = result.pnl >= 0;

    el.feedbackEmpty.classList.add('hidden');
    el.feedbackResult.classList.remove('hidden', 'animate-slide-in');
    void el.feedbackResult.offsetWidth;
    el.feedbackResult.classList.add('animate-slide-in');

    el.feedbackBadge.textContent = won ? 'PROFIT' : 'LOSS';
    el.feedbackBadge.className = won
      ? 'text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
      : 'text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30';

    el.feedbackSlStatus.textContent = result.stopLossHit
      ? `Stop-Loss Hit (Candle #${result.exitCandleIndex})`
      : `Held for ${result.totalRevealed || REVEAL_CANDLE_COUNT} Candles`;

    el.feedbackPnl.textContent = formatINR(result.pnl, true);
    el.feedbackPnl.className = `text-lg sm:text-xl font-extrabold tabular-nums ${
      won ? 'text-emerald-400' : 'text-rose-400'
    }`;

    el.feedbackDirection.textContent = direction === 'BUY' ? 'BUY (UP)' : 'SELL (DOWN)';
    el.feedbackEntry.textContent = formatINR(entryPrice);
    el.feedbackExit.textContent = formatINR(result.exitPrice);
    el.feedbackLogic.textContent = logic;
    el.feedbackExplanation.textContent = buildTradeExplanation(direction, logic, result, entryPrice);

    // Reveal real stock & date period after trade finishes
    if (state.scenarioMeta.isReal) {
      const periodText = state.scenarioMeta.period ? ` — ${state.scenarioMeta.period}` : '';
      const revealText = `Actual Market Replay: ${state.scenarioMeta.symbol}${periodText}`;

      if (el.feedbackReplayReveal) {
        el.feedbackReplayReveal.textContent = revealText;
        el.feedbackReplayReveal.classList.remove('hidden');
      }
      if (el.chartSymbol) {
        el.chartSymbol.textContent = `${state.scenarioMeta.symbol} • ${state.scenarioMeta.timeframe}`;
      }
      if (el.chartPatternBadge && state.scenarioMeta.period) {
        el.chartPatternBadge.textContent = state.scenarioMeta.period;
      }
    }
  }

  // =========================================================================
  // 6B. TRADE STATS & MISTAKE TRACKER (SYNCED WITH /api/trades)
  // =========================================================================
  function computeStatsFromTrades(trades) {
    const totalTrades = trades.length;
    if (totalTrades === 0) {
      return { totalTrades: 0, winRate: 0, bestStrategy: '—', worstStrategy: '—' };
    }

    let wins = 0;
    const byStrategy = {};

    trades.forEach((t) => {
      const won = typeof t.won === 'boolean' ? t.won : Number(t.pnl) > 0;
      if (won) wins += 1;

      const strategy = t.logic || t.strategy || 'Unknown';
      if (!byStrategy[strategy]) {
        byStrategy[strategy] = { total: 0, wins: 0, netPnl: 0 };
      }
      byStrategy[strategy].total += 1;
      if (won) byStrategy[strategy].wins += 1;
      byStrategy[strategy].netPnl += Number(t.pnl) || 0;
    });

    const winRate = Math.round((wins / totalTrades) * 100);
    const entries = Object.entries(byStrategy).map(([name, s]) => ({
      name,
      rate: s.wins / s.total,
      netPnl: s.netPnl,
    }));

    entries.sort((a, b) => b.rate - a.rate || b.netPnl - a.netPnl);
    const bestStrategy = entries[0]?.name || '—';
    const worstStrategy = entries.length > 1 ? entries[entries.length - 1].name : '—';

    return { totalTrades, winRate, bestStrategy, worstStrategy };
  }

  function renderTradeStats(stats) {
    if (!el.statsTotalTrades) return;
    const total = stats.totalTrades ?? 0;
    const rate = Math.round(stats.winRate ?? 0);

    el.statsTotalTrades.textContent = String(total);
    el.statsWinRate.textContent = `${rate}%`;
    el.statsWinRate.className = `text-lg font-extrabold tabular-nums ${
      rate >= 50 ? 'text-emerald-400' : total === 0 ? 'text-slate-300' : 'text-rose-400'
    }`;
    el.statsBestStrategy.textContent = stats.bestStrategy || '—';
    el.statsWorstStrategy.textContent = stats.worstStrategy || '—';
  }

  async function saveTradeAndRefreshStats(tradeData) {
    state.tradeHistory.push(tradeData);
    localStorage.setItem(TRADES_STORAGE_KEY, JSON.stringify(state.tradeHistory));

    // Optimistic local update
    renderTradeStats(computeStatsFromTrades(state.tradeHistory));
    if (el.statsSyncStatus) el.statsSyncStatus.textContent = 'Saving...';

    try {
      const Auth = window.TradeSikhoAuth;
      const res = await fetch(TRADES_API_URL, {
        method: 'POST',
        headers: Auth
          ? Auth.getAuthHeaders({ 'Content-Type': 'application/json' })
          : { 'Content-Type': 'application/json' },
        body: JSON.stringify(tradeData),
      });

      const data = await res.json().catch(() => ({}));
      if (handleAuthFailure(res, data)) return;

      if (Auth && Auth.isFreeLimitResponse(res, data)) {
        if (el.statsSyncStatus) el.statsSyncStatus.textContent = 'Pro required';
        Auth.openProModal(data.error || data.message || 'Free trade limit reached. Unlock TradeSikho Pro for ₹149!');
        return;
      }

      if (res.ok) {
        if (data && data.stats) {
          renderTradeStats(data.stats);
        } else if (Array.isArray(data?.trades)) {
          state.tradeHistory = data.trades;
          renderTradeStats(computeStatsFromTrades(state.tradeHistory));
        }
        if (el.statsSyncStatus) el.statsSyncStatus.textContent = 'Synced';
        if (Auth && Auth.showToast) Auth.showToast('Saved to Database ✓');
        return;
      }
    } catch (_) {
      // Backend offline — keep localStorage stats
    }

    if (el.statsSyncStatus) el.statsSyncStatus.textContent = 'Saved locally';
  }

  async function loadTradeStats() {
    try {
      const saved = localStorage.getItem(TRADES_STORAGE_KEY);
      if (saved) {
        state.tradeHistory = JSON.parse(saved) || [];
        renderTradeStats(computeStatsFromTrades(state.tradeHistory));
      }
    } catch (_) {
      state.tradeHistory = [];
    }

    try {
      const Auth = window.TradeSikhoAuth;
      const res = await fetch(TRADES_API_URL, {
        headers: Auth ? Auth.getAuthHeaders() : {},
      });
      if (res.status === 401) {
        const errData = await res.json().catch(() => ({}));
        if (handleAuthFailure(res, errData)) return;
      }
      if (res.ok) {
        const data = await res.json();
        const trades = Array.isArray(data) ? data : data.trades || [];
        if (data && data.stats) {
          state.tradeHistory = trades;
          renderTradeStats(data.stats);
        } else if (trades.length > 0) {
          state.tradeHistory = trades;
          localStorage.setItem(TRADES_STORAGE_KEY, JSON.stringify(trades));
          renderTradeStats(computeStatsFromTrades(trades));
        }
        if (el.statsSyncStatus) el.statsSyncStatus.textContent = 'Synced';
        if (Auth && Auth.showToast) Auth.showToast('Saved to Database ✓');
        return;
      }
    } catch (_) {
      // Backend offline
    }

    if (el.statsSyncStatus) el.statsSyncStatus.textContent = 'Local mode';
  }

  // =========================================================================
  // 7. RIGHT PANEL: TABS, AI TUTOR CHAT, NOTES & RISK CALCULATOR
  // =========================================================================
  function initTabs() {
    el.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');

        el.tabBtns.forEach((b) => {
          b.classList.remove('bg-slate-800', 'text-emerald-400', 'shadow-sm');
          b.classList.add('text-slate-400');
        });
        btn.classList.add('bg-slate-800', 'text-emerald-400', 'shadow-sm');
        btn.classList.remove('text-slate-400');

        el.tabPanels.forEach((panel) => {
          panel.classList.toggle('hidden', panel.id !== `tab-${target}`);
        });
      });
    });
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInlineMarkdown(escapedText) {
    return escapedText
      .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded bg-slate-800 text-cyan-300 text-[11px]">$1</code>');
  }

  function formatMarkdownToHtml(rawText) {
    const lines = escapeHtml(rawText).split(/\r?\n/);
    const htmlParts = [];
    let listType = null; // 'ul' | 'ol' | null

    const closeList = () => {
      if (listType) {
        htmlParts.push(`</${listType}>`);
        listType = null;
      }
    };

    lines.forEach((line) => {
      const trimmed = line.trim();

      if (!trimmed) {
        closeList();
        return;
      }

      // Headings: #, ##, ###
      const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
      if (headingMatch) {
        closeList();
        const level = headingMatch[1].length;
        const sizeClass = level === 1 ? 'text-sm' : level === 2 ? 'text-xs' : 'text-xs';
        htmlParts.push(
          `<h4 class="${sizeClass} font-bold text-emerald-300 mt-2 mb-1">${formatInlineMarkdown(headingMatch[2])}</h4>`
        );
        return;
      }

      // Unordered bullet list (- or *)
      const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
      if (ulMatch) {
        if (listType !== 'ul') {
          closeList();
          listType = 'ul';
          htmlParts.push('<ul class="list-disc pl-4 space-y-1 my-1.5">');
        }
        htmlParts.push(`<li>${formatInlineMarkdown(ulMatch[1])}</li>`);
        return;
      }

      // Ordered list (1. )
      const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
      if (olMatch) {
        if (listType !== 'ol') {
          closeList();
          listType = 'ol';
          htmlParts.push('<ol class="list-decimal pl-4 space-y-1 my-1.5">');
        }
        htmlParts.push(`<li>${formatInlineMarkdown(olMatch[1])}</li>`);
        return;
      }

      closeList();
      htmlParts.push(`<p class="my-1">${formatInlineMarkdown(trimmed)}</p>`);
    });

    closeList();
    return htmlParts.join('');
  }

  function appendChatMessage(sender, text) {
    const wrapper = document.createElement('div');
    const isUser = sender === 'user';

    wrapper.className = isUser
      ? 'ml-auto max-w-[85%] bg-emerald-500/15 border border-emerald-500/30 rounded-xl p-3 text-xs text-slate-100 leading-relaxed'
      : 'max-w-[90%] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 leading-relaxed';

    const label = document.createElement('span');
    label.className = isUser
      ? 'block text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1'
      : 'block text-[10px] font-bold uppercase tracking-wider text-cyan-400 mb-1';
    label.textContent = isUser ? 'You' : 'TradeSikho AI';

    const body = document.createElement('div');
    if (isUser) {
      body.className = 'whitespace-pre-wrap';
      body.textContent = text;
    } else {
      body.innerHTML = formatMarkdownToHtml(text);
    }

    wrapper.appendChild(label);
    wrapper.appendChild(body);
    el.chatMessages.appendChild(wrapper);
    el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
  }

  function showThinkingIndicator() {
    const wrapper = document.createElement('div');
    wrapper.className =
      'max-w-[90%] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-400 italic leading-relaxed animate-pulse';

    const label = document.createElement('span');
    label.className = 'block text-[10px] font-bold uppercase tracking-wider text-cyan-400 mb-1 not-italic';
    label.textContent = 'TradeSikho AI';

    const body = document.createElement('p');
    body.textContent = 'AI is thinking...';

    wrapper.appendChild(label);
    wrapper.appendChild(body);
    el.chatMessages.appendChild(wrapper);
    el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
    return wrapper;
  }

  function getChartContext() {
    const currentCandle = state.allCandles[state.visibleCount - 1];
    const lang = getCurrentLang();
    return {
      strategy: el.tradeLogicSelect ? el.tradeLogicSelect.value : '',
      currentPrice: currentCandle ? currentCandle.close : null,
      lastTradeResult: state.lastTradeResult,
      language: lang === 'en' ? 'English' : 'Hinglish',
    };
  }

  async function handleChatQuestion(question) {
    const trimmed = question.trim();
    if (!trimmed) return;

    const lang = getCurrentLang();
    const copy = WORKSPACE_COPY[lang] || WORKSPACE_COPY.en;

    appendChatMessage('user', trimmed);
    el.chatInput.value = '';

    const thinkingEl = showThinkingIndicator();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);

      const Auth = window.TradeSikhoAuth;
      const response = await fetch(CHAT_API_URL, {
        method: 'POST',
        headers: Auth
          ? Auth.getAuthHeaders({ 'Content-Type': 'application/json' })
          : { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language: lang === 'en' ? 'English' : 'Hinglish',
          chartContext: getChartContext(),
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const data = await response.json().catch(() => ({}));

      if (Auth && Auth.isFreeLimitResponse(response, data)) {
        thinkingEl.remove();
        const limitMsg = data.error || data.message || 'Free AI Tutor limit reached. Unlock TradeSikho Pro for ₹149!';
        appendChatMessage('ai', limitMsg);
        Auth.openProModal(limitMsg);
        return;
      }

      if (response.ok && data && data.reply) {
        thinkingEl.remove();
        appendChatMessage('ai', data.reply);
        return;
      }
    } catch (_) {
      // Backend offline or unreachable — fall back to offline educational reply
    }

    thinkingEl.remove();

    const fallbackReply = copy.aiReplies[trimmed] || copy.aiFallbackPrefix(trimmed);

    appendChatMessage('ai', fallbackReply);
  }

  function initChat() {
    el.chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleChatQuestion(el.chatInput.value);
    });

    el.chatChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        handleChatQuestion(chip.textContent);
      });
    });
  }

  async function saveNotesToServer(content) {
    try {
      const Auth = window.TradeSikhoAuth;
      const res = await fetch(NOTES_API_URL, {
        method: 'POST',
        headers: Auth
          ? Auth.getAuthHeaders({ 'Content-Type': 'application/json' })
          : { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: content, content }),
      });

      if (res.status === 401 || res.status === 403) {
        const data = await res.json().catch(() => ({}));
        if (handleAuthFailure(res, data)) return;
        if (Auth && Auth.isFreeLimitResponse(res, data)) {
          Auth.openProModal(data.error || data.message);
        }
      }

      if (res.ok) {
        el.notesStatus.textContent = 'Synced';
        if (Auth && Auth.showToast) Auth.showToast('Saved to Database ✓');
        return;
      }
    } catch (_) {
      // Backend offline — localStorage already holds the backup
    }
    el.notesStatus.textContent = 'Saved locally';
  }

  async function initNotes() {
    // Load localStorage backup first for instant display
    const savedNotes = localStorage.getItem(NOTES_STORAGE_KEY);
    if (savedNotes !== null) {
      el.notesTextarea.value = savedNotes;
    }

    // Try loading synced notes from backend
    try {
      const Auth = window.TradeSikhoAuth;
      const res = await fetch(NOTES_API_URL, {
        headers: Auth ? Auth.getAuthHeaders() : {},
      });
      if (res.status === 401) {
        const errData = await res.json().catch(() => ({}));
        if (handleAuthFailure(res, errData)) return;
      }
      if (res.ok) {
        const data = await res.json();
        const serverNotes = data.notes ?? data.content;
        if (typeof serverNotes === 'string') {
          el.notesTextarea.value = serverNotes;
          localStorage.setItem(NOTES_STORAGE_KEY, serverNotes);
          el.notesStatus.textContent = 'Synced';
        }
      }
    } catch (_) {
      el.notesStatus.textContent = savedNotes ? 'Saved locally' : 'Local mode';
    }

    let saveTimer = null;
    el.notesTextarea.addEventListener('input', () => {
      const val = el.notesTextarea.value;
      localStorage.setItem(NOTES_STORAGE_KEY, val);
      el.notesStatus.textContent = 'Saving...';

      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        saveNotesToServer(val);
      }, 500);
    });

    el.clearNotesBtn.addEventListener('click', () => {
      el.notesTextarea.value = '';
      localStorage.removeItem(NOTES_STORAGE_KEY);
      el.notesStatus.textContent = 'Cleared';
      saveNotesToServer('');
    });
  }

  function calculateRisk() {
    const capital = parseFloat(el.calcCapital.value) || 0;
    const riskPct = parseFloat(el.calcRiskPct.value) || 0;
    const slPoints = parseFloat(el.calcSlPoints.value) || 0;

    const riskAmount = capital * (riskPct / 100);
    const safeQty = slPoints > 0 ? Math.floor(riskAmount / slPoints) : 0;

    el.calcRiskAmount.textContent = formatINR(riskAmount);
    el.calcSafeQty.textContent = safeQty.toLocaleString('en-IN');
  }

  function initRiskCalculator() {
    [el.calcCapital, el.calcRiskPct, el.calcSlPoints].forEach((input) => {
      input.addEventListener('input', calculateRisk);
    });
    calculateRisk();
  }

  // =========================================================================
  // 8. EVENT LISTENERS & BOOTSTRAP
  // =========================================================================
  function applyWorkspaceLanguage(lang) {
    const copy = WORKSPACE_COPY[lang] || WORKSPACE_COPY.en;

    if (el.tradeLogicSelect) {
      Array.from(el.tradeLogicSelect.options).forEach((opt) => {
        if (copy.logicOptions[opt.value]) {
          opt.textContent = copy.logicOptions[opt.value];
        }
      });
      const selected = el.tradeLogicSelect.value;
      if (el.logicExplanation) {
        el.logicExplanation.textContent = copy.logicExplanations[selected] || '';
      }
    }

    const aiSubtitle = document.getElementById('ai-tutor-subtitle');
    if (aiSubtitle) aiSubtitle.textContent = copy.aiSubtitle;

    const aiWelcome = document.getElementById('ai-welcome-text');
    if (aiWelcome) aiWelcome.textContent = copy.aiWelcome;

    el.chatChips.forEach((chip, idx) => {
      if (copy.aiChips[idx]) {
        chip.textContent = copy.aiChips[idx];
      }
    });
  }

  function initControls() {
    el.tradeLogicSelect.addEventListener('change', () => {
      const selected = el.tradeLogicSelect.value;
      const copy = WORKSPACE_COPY[getCurrentLang()] || WORKSPACE_COPY.en;
      el.logicExplanation.textContent = copy.logicExplanations[selected] || '';
    });

    applyWorkspaceLanguage(getCurrentLang());
    window.addEventListener('tradesikho:lang-changed', (e) => {
      applyWorkspaceLanguage(e.detail?.lang || 'en');
    });

    el.buyBtn.addEventListener('click', () => executeTrade('BUY'));
    el.sellBtn.addEventListener('click', () => executeTrade('SELL'));
    el.nextChartBtn.addEventListener('click', () => loadRealChart(true));
    if (el.playLiveBtn) {
      el.playLiveBtn.addEventListener('click', togglePlayLive);
    }
    if (el.loadRealChartBtn) {
      el.loadRealChartBtn.addEventListener('click', () => loadRealChart(true));
    }
    if (el.stockSelector) {
      el.stockSelector.addEventListener('change', () => loadRealChart(true));
    }
    if (el.timeframeSelector) {
      el.timeframeSelector.addEventListener('change', () => loadRealChart(true));
    }

    if (el.closeTradeBtn) {
      el.closeTradeBtn.addEventListener('click', () => closeActiveTrade(null, false));
    }
    if (el.markSupportBtn) {
      el.markSupportBtn.addEventListener('click', () => markSupportResistanceLine('support'));
    }
    if (el.markResistanceBtn) {
      el.markResistanceBtn.addEventListener('click', () => markSupportResistanceLine('resistance'));
    }
    if (el.clearLinesBtn) {
      el.clearLinesBtn.addEventListener('click', clearDrawnLines);
    }

    el.resetBalanceBtn.addEventListener('click', () => {
      state.virtualBalance = INITIAL_BALANCE;
      updateBalanceDisplay();
    });

    if (el.autoSlBtn) {
      el.autoSlBtn.addEventListener('click', () => {
        const initialCount = state.initialVisibleCount || VISIBLE_CANDLE_COUNT;
        const currentCandle = state.allCandles[initialCount - 1];
        if (!currentCandle) return;

        const safeOffset = Math.max(5, Number((currentCandle.close * 0.015).toFixed(1)));
        const safeSl = (currentCandle.close - safeOffset).toFixed(1);
        el.stopLossInput.value = safeSl;

        if (el.autoSlHint) {
          el.autoSlHint.innerHTML = `<span class="text-emerald-400 font-semibold">Safe BUY SL set (${formatINR(Number(safeSl))}).</span> For SELL, set above ${formatINR(currentCandle.close)}.`;
        }
      });
    }
  }

  function initBeginnerTour() {
    if (!el.spotlightOverlay) return;

    const getSteps = () => (WORKSPACE_COPY[getCurrentLang()] || WORKSPACE_COPY.en).tourSteps;

    let currentStep = 0;

    function positionSpotlight() {
      const steps = getSteps();
      const step = steps[currentStep];
      const targetEl = document.getElementById(step.targetId);
      if (!targetEl) return;

      const rect = targetEl.getBoundingClientRect();
      const pad = 6;

      el.spotlightHighlight.style.top = `${Math.max(4, rect.top - pad)}px`;
      el.spotlightHighlight.style.left = `${Math.max(4, rect.left - pad)}px`;
      el.spotlightHighlight.style.width = `${rect.width + pad * 2}px`;
      el.spotlightHighlight.style.height = `${rect.height + pad * 2}px`;

      // Position floating tooltip cleanly inside viewport
      const tooltipW = Math.min(360, window.innerWidth - 24);
      const tooltipH = el.spotlightTooltip.offsetHeight || 190;

      let left = rect.left + rect.width / 2 - tooltipW / 2;
      left = Math.max(12, Math.min(left, window.innerWidth - tooltipW - 12));

      let top = rect.bottom + 14;
      if (top + tooltipH > window.innerHeight - 12) {
        top = rect.top - tooltipH - 14;
      }
      if (top < 12) {
        // Place beside left/right or center vertically if target is tall (like right panel)
        top = Math.max(16, Math.min(rect.top + 24, window.innerHeight - tooltipH - 16));
        if (rect.left > tooltipW + 24) {
          left = rect.left - tooltipW - 16;
        }
      }

      el.spotlightTooltip.style.top = `${top}px`;
      el.spotlightTooltip.style.left = `${left}px`;
    }

    function renderStep() {
      const steps = getSteps();
      const step = steps[currentStep];
      const targetEl = document.getElementById(step.targetId);

      el.spotlightStepBadge.textContent = `Step ${currentStep + 1} of ${steps.length}`;
      el.spotlightTitle.textContent = step.title;
      el.spotlightDesc.textContent = step.desc;
      el.spotlightNextBtn.textContent = currentStep === steps.length - 1 ? 'Finish ✓' : 'Next ->';

      el.spotlightDots.innerHTML = steps
        .map(
          (_, idx) =>
            `<span class="w-2 h-2 rounded-full transition-colors ${
              idx === currentStep ? 'bg-emerald-400' : 'bg-slate-700'
            }"></span>`
        )
        .join('');

      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(positionSpotlight, 180);
      }
    }

    function openTour() {
      currentStep = 0;
      el.spotlightOverlay.classList.remove('hidden');
      renderStep();
    }

    function closeTour() {
      el.spotlightOverlay.classList.add('hidden');
      localStorage.setItem(TOUR_STORAGE_KEY, 'true');
    }

    if (el.openGuideBtn) el.openGuideBtn.addEventListener('click', openTour);
    if (el.spotlightSkipBtn) el.spotlightSkipBtn.addEventListener('click', closeTour);
    if (el.spotlightNextBtn) {
      el.spotlightNextBtn.addEventListener('click', () => {
        const steps = getSteps();
        if (currentStep < steps.length - 1) {
          currentStep += 1;
          renderStep();
        } else {
          closeTour();
        }
      });
    }

    window.addEventListener('resize', () => {
      if (!el.spotlightOverlay.classList.contains('hidden')) {
        positionSpotlight();
      }
    });

    // Auto-show once on user's first visit (after mandatory Terms are accepted)
    if (!localStorage.getItem(TOUR_STORAGE_KEY)) {
      if (localStorage.getItem('tradesikho_terms_accepted') === 'true') {
        setTimeout(openTour, 350);
      } else {
        window.addEventListener(
          'tradesikho:terms-accepted',
          () => {
            if (!localStorage.getItem(TOUR_STORAGE_KEY)) {
              setTimeout(openTour, 250);
            }
          },
          { once: true }
        );
      }
    }
  }

  function initMarketMovers() {
    if (!el.moversGainersList || !el.moversLosersList) return;

    const gainers = [
      { symbol: 'RELIANCE.NS', label: 'RELIANCE', name: 'Reliance Industries', change: '+2.84%' },
      { symbol: 'TATAMOTORS.NS', label: 'TATAMOTORS', name: 'Tata Motors', change: '+2.31%' },
      { symbol: 'ICICIBANK.NS', label: 'ICICIBANK', name: 'ICICI Bank', change: '+1.92%' },
      { symbol: '^NSEI', label: 'NIFTY 50', name: 'Benchmark Index', change: '+1.18%' },
    ];

    const losers = [
      { symbol: 'INFY.NS', label: 'INFY', name: 'Infosys Ltd', change: '-2.14%' },
      { symbol: 'HDFCBANK.NS', label: 'HDFCBANK', name: 'HDFC Bank', change: '-1.67%' },
      { symbol: 'TCS.NS', label: 'TCS', name: 'Tata Consultancy', change: '-1.25%' },
      { symbol: 'SBIN.NS', label: 'SBIN', name: 'State Bank of India', change: '-0.94%' },
    ];

    const renderList = (container, items, isGainer) => {
      container.innerHTML = items
        .map(
          (item) => `
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
            <div class="min-w-0">
              <span class="text-xs font-bold text-white block truncate">${item.label}</span>
              <span class="text-[10px] text-slate-400 block truncate">${item.name}</span>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                isGainer
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
              }">${item.change}</span>
              <button
                type="button"
                data-practice-symbol="${item.symbol}"
                class="practice-mover-btn text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 transition-colors"
              >
                Practice Chart →
              </button>
            </div>
          </div>
        `
        )
        .join('');
    };

    renderList(el.moversGainersList, gainers, true);
    renderList(el.moversLosersList, losers, false);

    document.querySelectorAll('.practice-mover-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sym = btn.getAttribute('data-practice-symbol');
        if (el.stockSelector && sym) {
          el.stockSelector.value = sym;
          loadRealChart(true);
          const chartCard = document.getElementById('tour-chart-card');
          if (chartCard) chartCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  function bootstrap() {
    updateBalanceDisplay();
    initChart();

    // Check if user arrived via a Market Movers "Practice Chart ->" link (?symbol=...)
    const urlParams = new URLSearchParams(window.location.search);
    const initialSymbol = urlParams.get('symbol');
    if (initialSymbol && el.stockSelector) {
      const hasOption = Array.from(el.stockSelector.options).some((opt) => opt.value === initialSymbol);
      if (hasOption) el.stockSelector.value = initialSymbol;
    }

    loadRealChart(false);
    initControls();
    initBeginnerTour();
    initTabs();
    initChat();
    initNotes();
    initRiskCalculator();
    initMarketMovers();
    loadTradeStats();
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();
