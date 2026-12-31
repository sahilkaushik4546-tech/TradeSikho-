const crypto = require('crypto');
const { ChatGoogleGenerativeAI } = require('@langchain/google-genai');
const { SystemMessage, HumanMessage } = require('@langchain/core/messages');
const { prisma } = require('../config/db');

const REQUIRED_PASS_PERCENTAGE = 90;
const QUESTIONS_PER_TEST = 6;
const DIFFICULTY_LEVELS = {
  easy: 'Foundational concepts, clear candlestick/chart definitions, and straightforward beginner scenarios.',
  medium: 'Multi-timeframe analysis, chart pattern setups, breakout/retest confirmations, and practical trade management.',
  high: 'Institutional price-action (liquidity sweeps, stop hunts, bull/bear traps, order absorption) and multi-step risk-reward or position-sizing math scenarios.',
};

const TEST_TOPICS = {
  1: { testNumber: 1, title: 'Candlestick Basics & Market Structure', isPro: false },
  2: { testNumber: 2, title: 'Support, Resistance & Breakouts', isPro: true },
  3: { testNumber: 3, title: 'Risk Management, Stop-Loss & Position Sizing', isPro: true },
  4: { testNumber: 4, title: 'Moving Averages, RSI & Trend Reversals', isPro: true },
};

// 20+ pure English scenario-based fallback questions per test level
const FALLBACK_POOLS = {
  1: [
    { id: 101, question: 'A stock opens at ₹500, drops to ₹485 intraday, and closes at ₹520. What does this candle indicate?', options: ['Strong selling pressure at close', 'Bullish momentum with buyers absorbing the dip', 'Market indecision with zero trend', 'Guaranteed gap down next day'], correctIndex: 1, explanation: 'Closing well above the open after recovering from ₹485 shows strong buyer control.' },
    { id: 102, question: 'In a bullish green candlestick, where is the closing price located relative to the opening price?', options: ['Below the opening price', 'Above the opening price', 'Always equal to the low', 'Below the lower wick'], correctIndex: 1, explanation: 'A bullish green candle always closes higher than where it opened.' },
    { id: 103, question: 'After a prolonged downtrend, a candle forms with a small body near the top and a lower wick 3x the body size. What is it?', options: ['Shooting Star', 'Hammer', 'Marubozu', 'Bearish Engulfing'], correctIndex: 1, explanation: 'A Hammer at the bottom of a downtrend shows buyers rejected lower prices.' },
    { id: 104, question: 'What does a Doji candlestick with virtually identical open and close prices signify?', options: ['Aggressive breakout', 'Indecision between buyers and sellers', 'Mandatory stop-loss trigger', 'Institutional accumulation only'], correctIndex: 1, explanation: 'A Doji reflects equilibrium and indecision between bulls and bears.' },
    { id: 105, question: 'Which sequence defines a classic bullish market structure?', options: ['Lower Highs and Lower Lows', 'Higher Highs and Higher Lows', 'Equal Highs and Lower Lows', 'Flat opens and closes'], correctIndex: 1, explanation: 'An uptrend is structurally defined by consecutive Higher Highs and Higher Lows.' },
    { id: 106, question: 'A Shooting Star appears right at a major resistance after a sharp rally. What does the long upper wick show?', options: ['Buyers pushed higher and held gains', 'Sellers rejected higher prices aggressively', 'Zero trading volume', 'A bullish continuation guarantee'], correctIndex: 1, explanation: 'The long upper wick shows buyers failed to sustain the highs as sellers stepped in.' },
    { id: 107, question: 'What characterizes a Bullish Marubozu candle?', options: ['Long upper and lower shadows with tiny body', 'Full-bodied green candle with little to no wicks', 'Equal open and close', 'Red body closing at the low'], correctIndex: 1, explanation: 'A Bullish Marubozu indicates buyers controlled the session from open to close.' },
    { id: 108, question: 'In a Bullish Engulfing pattern, how does the second candle relate to the first red candle?', options: ['It is smaller and inside the first body', 'Its green body completely covers the prior red body', 'It gaps down and closes lower', 'It has no body'], correctIndex: 1, explanation: 'A Bullish Engulfing candle completely engulfs the prior bearish body, signaling a shift in momentum.' },
    { id: 109, question: 'When an uptrend breaks below its most recent Higher Low, what is this structural event called?', options: ['Break of Structure (BOS) / Change of Character', 'Golden Cross', 'Bullish Flag', 'Volume Spike'], correctIndex: 0, explanation: 'Breaking a prior Higher Low signals a potential trend shift or Change of Character.' },
    { id: 110, question: 'Which candle pattern consists of three consecutive long green candles each closing near its high?', options: ['Three Black Crows', 'Three White Soldiers', 'Evening Star', 'Dark Cloud Cover'], correctIndex: 1, explanation: 'Three White Soldiers is a strong bullish reversal or continuation pattern.' },
    { id: 111, question: 'A Morning Star pattern is best described as:', options: ['A 3-candle bearish reversal at tops', 'A 3-candle bullish reversal at bottoms', 'A single-candle continuation', 'A sideways range indicator'], correctIndex: 1, explanation: 'Morning Star is a 3-candle bullish reversal: bearish candle, small indecision candle, strong bullish candle.' },
    { id: 112, question: 'What does an Inside Bar (Harami) pattern indicate?', options: ['Price volatility expansion', 'Short-term consolidation inside the prior candle range', 'Guaranteed breakdown', 'Market closure'], correctIndex: 1, explanation: 'An Inside Bar stays within the high-low range of the mother bar, showing temporary consolidation.' },
    { id: 113, question: 'If a Bearish Engulfing candle forms at an all-time high, what should a beginner trader watch for?', options: ['Blindly buying more', 'Potential bearish reversal or pullback', 'Ignoring stop-losses', 'Doubling leverage'], correctIndex: 1, explanation: 'Bearish Engulfing at resistance warns that sellers have overwhelmed buyers.' },
    { id: 114, question: 'What does the upper shadow (wick) of any candlestick represent?', options: ['The distance between open and close', 'The highest price reached before selling pushed it back down', 'The lowest price of the session', 'Total shares traded'], correctIndex: 1, explanation: 'The upper wick marks the session high above the candle body.' },
    { id: 115, question: 'In a downtrend, what confirms sellers remain in control of market structure?', options: ['Higher Highs', 'Lower Highs and Lower Lows', 'Doji candles only', 'Gap ups'], correctIndex: 1, explanation: 'Lower Highs and Lower Lows confirm bearish market structure.' },
    { id: 116, question: 'What is a Spinning Top candlestick?', options: ['Tiny body centered between long upper and lower wicks', 'No wicks at all', 'Only an upper wick', 'A gap-down red bar'], correctIndex: 0, explanation: 'A Spinning Top shows neither buyers nor sellers could gain decisive control.' },
    { id: 117, question: 'Which 3-candle pattern signals a bearish reversal at the top of an uptrend?', options: ['Morning Star', 'Evening Star', 'Three White Soldiers', 'Bullish Hammer'], correctIndex: 1, explanation: 'Evening Star is the bearish counterpart to Morning Star at market tops.' },
    { id: 118, question: 'Why is candlestick context (where it forms) more important than the candle shape alone?', options: ['Colors change randomly', 'A Hammer at support is meaningful, whereas in mid-range it is weak', 'Wicks only matter on 1-minute charts', 'Volume is always zero'], correctIndex: 1, explanation: 'Candlestick signals are far more reliable at key support, resistance, or trend extremes.' },
    { id: 119, question: 'What happens in a Dark Cloud Cover pattern?', options: ['A green candle opens below and closes above', 'A red candle opens above the prior green high and closes below its midpoint', 'Three Dojis appear in a row', 'Price stays flat'], correctIndex: 1, explanation: 'Dark Cloud Cover is a bearish reversal where sellers erase more than half of the prior green candle.' },
    { id: 120, question: 'During sideways consolidation (range-bound market), price typically:', options: ['Makes continuous Higher Highs', 'Oscillates between horizontal support and resistance', 'Never forms wicks', 'Gaps up daily'], correctIndex: 1, explanation: 'A sideways range bounces between a defined floor (support) and ceiling (resistance).' },
  ],
  2: [
    { id: 201, question: 'A stock bounces upward three times from ₹1,200 over two months. What is ₹1,200?', options: ['Resistance zone', 'Support zone', 'Moving average', 'Upper circuit'], correctIndex: 1, explanation: 'Repeated upward bounces from a level define it as a strong Support zone.' },
    { id: 202, question: 'What confirms a valid upside breakout above a ₹1,500 resistance level?', options: ['A brief wick touching ₹1,505 then closing at ₹1,490', 'A strong candle closing decisively above ₹1,500 with volume', 'Opening at ₹1,480', 'Low volume drift'], correctIndex: 1, explanation: 'A solid candle close above resistance backed by volume reduces fakeout risk.' },
    { id: 203, question: 'When a major support level breaks down decisively, what role does it often play later?', options: ['New Resistance (Role Reversal)', 'Permanent floor', 'Dividend trigger', 'Zero-risk zone'], correctIndex: 0, explanation: 'Broken support frequently turns into resistance on subsequent rallies.' },
    { id: 204, question: 'What is a "Breakout and Retest" entry?', options: ['Buying before price reaches resistance', 'Waiting for price to break resistance, pull back to test it as support, and bounce', 'Selling at support', 'Ignoring candle closes'], correctIndex: 1, explanation: 'A retest confirms old resistance is acting as new support before entry.' },
    { id: 205, question: 'Price spikes above resistance on weak volume and immediately closes back below it. What is this?', options: ['Valid breakout', 'Fakeout / Bull Trap', 'Golden Cross', 'Strong accumulation'], correctIndex: 1, explanation: 'A failed move above resistance that closes back inside the range is a fakeout.' },
    { id: 206, question: 'Why is Support & Resistance better viewed as a "zone" rather than an exact single rupee price?', options: ['Charts cannot show decimals', 'Institutional orders cluster across a price band, causing slight overshoots', 'Brokers round prices', 'Candles have no wicks'], correctIndex: 1, explanation: 'Buy and sell orders sit across a range, making zones more practical than exact lines.' },
    { id: 207, question: 'If a resistance level is tested 5 times in a single week, what usually happens to the sellers there?', options: ['Sell orders get absorbed, increasing the chance of an upward breakout', 'The level becomes permanently unbreakable', 'The stock is delisted', 'Volume drops to zero'], correctIndex: 0, explanation: 'Repeated tests consume resting supply at resistance, making a breakout more likely.' },
    { id: 208, question: 'Which timeframe generally produces stronger, more reliable Support and Resistance levels?', options: ['1-minute chart', 'Daily or Weekly chart', '5-second tick chart', '15-second chart'], correctIndex: 1, explanation: 'Higher timeframes carry more institutional participation and stronger S/R levels.' },
    { id: 209, question: 'In an Ascending Triangle pattern, what do you observe?', options: ['Lower highs against flat support', 'Higher lows pressing up against flat horizontal resistance', 'Random spikes', 'Expanding volatility'], correctIndex: 1, explanation: 'Ascending Triangles show buyers stepping in higher each time against a flat ceiling.' },
    { id: 210, question: 'What happens in a Descending Triangle breakdown?', options: ['Price breaks above flat resistance', 'Lower highs push price down until flat support breaks', 'Price stays flat forever', 'Buyers dominate'], correctIndex: 1, explanation: 'Sellers create lower highs, pressuring horizontal support until it gives way.' },
    { id: 211, question: 'Why should beginners avoid chasing a candle that has already surged 8% far above resistance?', options: ['Poor Risk-to-Reward and high pullback risk', 'Because green candles are illegal', 'Because volume is too high', 'Because markets close early'], correctIndex: 0, explanation: 'Chasing extended moves forces a wide stop-loss and exposes you to sharp pullbacks.' },
    { id: 212, question: 'A stock trades in a tight ₹800–₹820 box for 3 weeks and then closes at ₹832 on 3x average volume. What happened?', options: ['Range breakdown', 'High-volume range breakout', 'Fakeout', 'Sideways continuation'], correctIndex: 1, explanation: 'Closing outside the box with 3x volume signals a strong range breakout.' },
    { id: 213, question: 'Where do trapped buyers typically place sell orders after a failed breakout?', options: ['Far above the high', 'Around the broken support/entry zone, adding selling pressure', 'At zero', 'Nowhere'], correctIndex: 1, explanation: 'Trapped longs exit near breakeven or stop levels, accelerating downward momentum.' },
    { id: 214, question: 'What is a Psychological Support/Resistance level?', options: ['A random decimal like ₹1,437.65', 'Round numbers like ₹1,000, ₹2,500, or Nifty 24,000', 'Yesterday’s volume', 'Brokerage fee'], correctIndex: 1, explanation: 'Traders naturally cluster orders around round numbers, creating psychological S/R.' },
    { id: 215, question: 'When drawing a horizontal support line, what points should you connect?', options: ['At least two or more swing lows', 'Random candle midpoints', 'Only the latest candle open', 'Volume bars'], correctIndex: 0, explanation: 'Connecting multiple swing lows where price bounced establishes valid support.' },
    { id: 216, question: 'If you plan to SHORT a breakdown below ₹900 support, what confirms the move?', options: ['A wick touching ₹898 then bouncing to ₹910', 'A decisive candle close below ₹900 with rising volume', 'A green Hammer at ₹900', 'Flat volume'], correctIndex: 1, explanation: 'A solid close below support with volume confirms sellers have broken the floor.' },
    { id: 217, question: 'What is a "Throwback" after an upside breakout?', options: ['Price crashing 50%', 'Price briefly pulling back to retest the broken resistance before continuing up', 'Trading halted', 'Reversing into a downtrend'], correctIndex: 1, explanation: 'A throwback is a healthy retest of the breakout level before the next leg up.' },
    { id: 218, question: 'Why is volume an important filter for breakouts?', options: ['High volume confirms institutional participation behind the move', 'Volume lowers brokerage', 'Low volume means stronger breakouts', 'Volume only matters for indices'], correctIndex: 0, explanation: 'Strong volume validates that real money is backing the breakout.' },
    { id: 219, question: 'A stock forms a Double Bottom at ₹650 with a neckline at ₹700. When is the pattern confirmed?', options: ['At ₹655', 'When price breaks and closes above the ₹700 neckline', 'When price falls below ₹650', 'Before the second bottom'], correctIndex: 1, explanation: 'A Double Bottom completes only when the neckline resistance is broken.' },
    { id: 220, question: 'If a stock is stuck between ₹400 support and ₹450 resistance, where is the highest-probability BUY zone?', options: ['Right at ₹449 resistance', 'Near ₹400 support with bullish confirmation', 'In the exact middle at ₹425', 'Above ₹450 before any candle closes'], correctIndex: 1, explanation: 'Buying near support gives tight stop-loss placement and favorable reward-to-risk.' },
  ],
  3: [
    { id: 301, question: 'With ₹1,00,000 capital and a strict 1% risk rule, what is your maximum allowed loss on a single trade?', options: ['₹10,000', '₹5,000', '₹1,000', '₹500'], correctIndex: 2, explanation: '1% of ₹1,00,000 equals ₹1,000 maximum risk per trade.' },
    { id: 302, question: 'You risk ₹1,000 on a BUY trade at ₹500 with a Stop-Loss at ₹480 (20 points). What is your safe position size?', options: ['100 shares', '50 shares', '20 shares', '200 shares'], correctIndex: 1, explanation: 'Safe Quantity = Risk Amount (₹1,000) ÷ Stop-Loss Points (₹20) = 50 shares.' },
    { id: 303, question: 'What does a 1:3 Risk-to-Reward ratio mean?', options: ['Risking ₹300 to make ₹100', 'Risking ₹100 to target ₹300 profit', 'Taking 3 trades a day', 'Using 3x leverage'], correctIndex: 1, explanation: '1:3 R:R means your target profit is 3 times your defined risk.' },
    { id: 304, question: 'Where should a disciplined trader place the Stop-Loss for a BUY setup?', options: ['Above the entry price', 'Just below the recent swing low or support zone', 'Nowhere—wait and hope', 'At the target price'], correctIndex: 1, explanation: 'Placing the SL below swing low/support exits automatically if the setup invalidates.' },
    { id: 305, question: 'If you have a 40% win rate but maintain a 1:3 Risk-to-Reward ratio over 10 trades, what is your net outcome?', options: ['Net loss', 'Net profit (+6R)', 'Breakeven', 'Zero trades'], correctIndex: 1, explanation: '4 wins × 3R = +12R; 6 losses × 1R = -6R; Net = +6R profit.' },
    { id: 306, question: 'Why is "Revenge Trading" after a losing trade dangerous?', options: ['It increases emotional decisions and oversized risk, risking account blowup', 'Brokers ban profitable accounts', 'Markets close immediately', 'It guarantees 1:5 R:R'], correctIndex: 0, explanation: 'Revenge trading abandons rules and magnifies losses.' },
    { id: 307, question: 'What is the primary purpose of a Trailing Stop-Loss?', options: ['To widen your initial loss', 'To lock in unrealized profits as price moves in your favor', 'To avoid paying taxes', 'To remove your entry order'], correctIndex: 1, explanation: 'A trailing SL follows favorable price movement to protect accrued gains.' },
    { id: 308, question: 'If your Stop-Loss is 40 points away instead of 20 points, how should your quantity change to keep rupee risk constant?', options: ['Double the quantity', 'Cut the quantity in half', 'Keep quantity identical', 'Trade 10x size'], correctIndex: 1, explanation: 'Wider stop-losses require smaller position sizes to keep dollar/rupee risk fixed.' },
    { id: 309, question: 'What happens if you lose 50% of your trading capital?', options: ['You need a 50% gain to recover', 'You need a 100% gain just to get back to breakeven', 'You recover in 1 trade automatically', 'Nothing changes'], correctIndex: 1, explanation: 'Dropping from ₹1,00,000 to ₹50,000 requires doubling (100% gain) to recover.' },
    { id: 310, question: 'When should you move your Stop-Loss further away from your entry on a losing trade?', options: ['Whenever price approaches it', 'Never—widening a stop-loss breaks risk management', 'Every 5 minutes', 'Only on Fridays'], correctIndex: 1, explanation: 'Moving a stop-loss farther away turns a small planned loss into a catastrophic one.' },
    { id: 311, question: 'You risk ₹2,000 per trade with a ₹2,00,000 account. What percentage are you risking per trade?', options: ['0.5%', '1%', '2%', '5%'], correctIndex: 1, explanation: '₹2,000 ÷ ₹2,00,000 = 1% risk per trade.' },
    { id: 312, question: 'What is a "Daily Max Loss Limit" rule?', options: ['Stopping trading for the day once daily losses hit a preset cap (e.g., 2%–3%)', 'Borrowing more money when down', 'Never using stop-losses', 'Trading only the last 5 minutes'], correctIndex: 0, explanation: 'A daily loss cap prevents tilt and protects capital on bad market days.' },
    { id: 313, question: 'In a SELL (short) trade entered at ₹1,000, where should the Stop-Loss be placed?', options: ['Below ₹1,000 (e.g., ₹970)', 'Above ₹1,000 (e.g., ₹1,020 above recent swing high)', 'At ₹0', 'At ₹900'], correctIndex: 1, explanation: 'In a short trade, you lose if price rises, so the SL must sit above entry/resistance.' },
    { id: 314, question: 'Why is slippage important to consider when placing stop-losses in fast markets?', options: ['Execution may occur slightly worse than your exact stop price', 'Slippage always gives extra profit', 'Slippage only happens in crypto', 'It eliminates brokerage'], correctIndex: 0, explanation: 'Fast-moving or illiquid markets can fill stop orders at a slightly worse price.' },
    { id: 315, question: 'Which trader is more likely to survive a 6-trade losing streak?', options: ['Trader A risking 1% per trade', 'Trader B risking 15% per trade', 'Trader C using no stop-loss', 'Trader D doubling size after each loss'], correctIndex: 0, explanation: 'Risking 1% leaves ~94% of capital intact after 6 consecutive losses.' },
    { id: 316, question: 'What is "Over-leveraging"?', options: ['Taking a position size so large that a tiny normal move wipes out your margin', 'Using a 1% risk rule', 'Keeping cash in reserve', 'Trading 1:2 R:R'], correctIndex: 0, explanation: 'Over-leveraging leaves no room for normal market noise and causes margin calls.' },
    { id: 317, question: 'Before clicking BUY or SELL, which three numbers must you know?', options: ['Yesterday’s high, CEO name, P/E ratio', 'Entry price, Stop-Loss price, and Target price', 'Only the stock ticker', 'Total market cap only'], correctIndex: 1, explanation: 'Defining Entry, Stop-Loss, and Target beforehand ensures objective risk-reward.' },
    { id: 318, question: 'What is the danger of Martingale (doubling trade size after every loss)?', options: ['A normal losing streak quickly causes exponential losses and account ruin', 'It guarantees steady profits', 'It reduces risk', 'It lowers volatility'], correctIndex: 0, explanation: 'Doubling down exponentially escalates risk until capital or margin is exhausted.' },
    { id: 319, question: 'If your setup offers only a 1:0.5 Risk-to-Reward (risking ₹200 to make ₹100), what should you do?', options: ['Skip the trade and wait for a better setup', 'Take it with 5x quantity', 'Remove the stop-loss', 'Buy blindly'], correctIndex: 0, explanation: 'Unfavorable R:R requires an unrealistically high win rate to stay profitable.' },
    { id: 320, question: 'Why should you keep a trading journal of every executed trade?', options: ['To review mistakes, track strategy win rates, and improve discipline', 'To impress friends', 'Because exchanges require it for retail', 'To predict exact tops'], correctIndex: 0, explanation: 'Journaling reveals which setups work and where emotional errors occur.' },
  ],
  4: [
    { id: 401, question: 'What is a "Golden Cross" in moving average analysis?', options: ['Short-term MA (e.g., 50-day) crossing above long-term MA (e.g., 200-day)', 'Short-term MA crossing below long-term MA', 'RSI hitting 50', 'Volume dropping to zero'], correctIndex: 0, explanation: 'A Golden Cross occurs when a faster MA crosses above a slower MA, signaling bullish momentum.' },
    { id: 402, question: 'An RSI (14) reading above 70 generally indicates that a stock is:', options: ['Oversold', 'Overbought / extended to the upside', 'Halted', 'In a guaranteed crash'], correctIndex: 1, explanation: 'RSI > 70 signals overbought conditions where a pullback or pause may occur.' },
    { id: 403, question: 'What does an RSI reading below 30 typically suggest?', options: ['Overbought', 'Oversold conditions where selling may be exhausted', 'Golden Cross', 'Resistance breakout'], correctIndex: 1, explanation: 'RSI < 30 indicates oversold territory, often watched for bullish reversal clues.' },
    { id: 404, question: 'Price makes a Lower Low, but RSI forms a Higher Low. What is this signal called?', options: ['Bearish Divergence', 'Bullish Divergence', 'Death Cross', 'Moving Average Convergence'], correctIndex: 1, explanation: 'Bullish Divergence shows downward momentum is weakening despite a lower price low.' },
    { id: 405, question: 'In a strong uptrend, how do traders commonly use the 20 EMA?', options: ['As dynamic support for pullback entries', 'As a guaranteed top signal', 'To short every bounce', 'It has no use in trends'], correctIndex: 0, explanation: 'Price frequently respects the 20 EMA as dynamic support during healthy uptrends.' },
    { id: 406, question: 'What is a "Death Cross"?', options: ['50 MA crossing below 200 MA, signaling bearish trend shift', '20 EMA crossing above 50 EMA', 'RSI crossing 70', 'A Hammer at support'], correctIndex: 0, explanation: 'A Death Cross occurs when the faster MA crosses below the slower MA.' },
    { id: 407, question: 'A Double Top ("M" pattern) forms near ₹2,000. What confirms the bearish reversal?', options: ['Price touching ₹2,000 once', 'Price breaking and closing below the middle neckline', 'RSI staying at 50', 'A green Marubozu'], correctIndex: 1, explanation: 'A Double Top is confirmed only when price breaks below the trough (neckline) between the two peaks.' },
    { id: 408, question: 'Why is an Exponential Moving Average (EMA) faster to react than a Simple Moving Average (SMA)?', options: ['EMA gives greater weight to the most recent prices', 'EMA ignores closing prices', 'SMA uses volume only', 'EMA only works on 1-day charts'], correctIndex: 0, explanation: 'EMA weights recent candles more heavily, reducing lag compared to SMA.' },
    { id: 409, question: 'What is Bearish RSI Divergence?', options: ['Price makes a Higher High while RSI makes a Lower High', 'Price makes a Lower Low while RSI makes a Higher Low', 'Both make Higher Highs', 'RSI stays at 30'], correctIndex: 0, explanation: 'Bearish Divergence warns that buying momentum is fading even as price ticks higher.' },
    { id: 410, question: 'During a strong uptrend, why can shorting solely because RSI > 70 be risky?', options: ['RSI can remain overbought for weeks while price keeps rallying', 'RSI > 70 is illegal to short', 'Moving averages disappear', 'Volume turns negative'], correctIndex: 0, explanation: 'In strong trends, overbought readings reflect strength rather than an immediate reversal.' },
    { id: 411, question: 'In a Head and Shoulders pattern, which line acts as the breakdown trigger?', options: ['The Left Shoulder', 'The Neckline', 'The 200 SMA', 'The highest wick'], correctIndex: 1, explanation: 'A close below the Neckline completes the bearish Head and Shoulders reversal.' },
    { id: 412, question: 'What does an Inverse Head and Shoulders pattern signal?', options: ['Bearish continuation', 'Bullish trend reversal after a downtrend', 'Sideways consolidation', 'High inflation'], correctIndex: 1, explanation: 'Inverse Head and Shoulders is a classic bottoming bullish reversal pattern.' },
    { id: 413, question: 'When price trades below a falling 50 EMA and 200 EMA, what is the primary trend?', options: ['Strong Uptrend', 'Bearish Downtrend', 'Neutral', 'Bullish Breakout'], correctIndex: 1, explanation: 'Price below declining key moving averages confirms a bearish trend.' },
    { id: 414, question: 'Why do moving average crossovers lag price action?', options: ['They are calculated from historical past prices', 'They predict future earnings', 'They use random numbers', 'They only update monthly'], correctIndex: 0, explanation: 'Moving averages average past closes, so crossovers confirm trends after they begin.' },
    { id: 415, question: 'In a sideways range, how do moving averages typically behave?', options: ['They flatten out and price whipsaws back and forth across them', 'They slope steeply upward', 'They never touch price', 'They turn into support only'], correctIndex: 0, explanation: 'Flat, tangled moving averages signal a choppy, range-bound market where crossovers fail.' },
    { id: 416, question: 'What does an RSI reading crossing back above 50 from below often indicate?', options: ['Momentum shifting from bearish to bullish', 'Guaranteed crash', 'Market holiday', 'Zero volume'], correctIndex: 0, explanation: 'RSI 50 acts as the momentum midline; crossing above 50 favors bulls.' },
    { id: 417, question: 'Combining a 20 EMA pullback with a Bullish Hammer candle is an example of:', options: ['Confluence (multiple signals aligning)', 'Revenge trading', 'Over-leveraging', 'Random guessing'], correctIndex: 0, explanation: 'Confluence increases trade quality by aligning trend, dynamic support, and price action.' },
    { id: 418, question: 'When a stock gaps up above its 200-day SMA on massive volume after a base, what does it signal?', options: ['Potential long-term trend reversal to the upside', 'Immediate delisting', 'Bearish Death Cross', 'Sideways chop'], correctIndex: 0, explanation: 'Reclaiming the 200 SMA on heavy volume often marks institutional accumulation.' },
    { id: 419, question: 'What is the danger of using too many overlapping indicators (e.g., 8 oscillators at once)?', options: ['Analysis paralysis and conflicting signals', 'Higher accuracy always', 'Faster execution', 'Lower brokerage'], correctIndex: 0, explanation: 'Too many indicators create clutter and hesitation; clean price action + 1–2 tools works best.' },
    { id: 420, question: 'Before trading a reversal pattern like Double Bottom, what should you verify?', options: ['Trend context, neckline breakout/confirmation, and clear Stop-Loss placement', 'Only the stock name', 'Random social media tips', 'Ignore risk management'], correctIndex: 0, explanation: 'Confirming the breakout and defining risk prevents catching falling knives.' },
  ],
};

// In-memory store for issued test sessions so dynamic AI questions are graded accurately
const issuedSessions = new Map();
const latestKeyMap = new Map();

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getTestDefinition(testNumber) {
  return TEST_TOPICS[Number(testNumber)] || null;
}

async function generateFreshAiQuestions(testDef, difficulty = 'easy') {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey || apiKey === 'your_api_key_here') {
    throw new Error('GOOGLE_API_KEY is not configured');
  }

  const seed = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const difficultyGuide = DIFFICULTY_LEVELS[difficulty] || DIFFICULTY_LEVELS.easy;
  const model = new ChatGoogleGenerativeAI({
    model: 'gemini-3.5-flash-lite',
    apiKey,
    temperature: 0.9,
  });

  const systemPrompt = `You are a senior trading exam author. Generate exactly ${QUESTIONS_PER_TEST} brand-new, scenario-based multiple-choice questions in 100% pure, clean English (NO Hindi or Hinglish words).
Every question must test practical understanding of "${testDef.title}" at the "${difficulty.toUpperCase()}" difficulty level: ${difficultyGuide}
Return ONLY valid JSON with no markdown fences, matching this exact schema:
[
  {
    "question": "Scenario-based question in pure English...",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Clear 1-2 sentence explanation in pure English."
  }
]`;

  const userPrompt = `Randomization Seed: ${seed}
Test Level: Test ${testDef.testNumber} - ${testDef.title}
Difficulty: ${difficulty.toUpperCase()} (${difficultyGuide})
Generate ${QUESTIONS_PER_TEST} completely fresh, non-repeating, scenario-based MCQs in 100% pure English with 4 distinct options each and correctIndex (0-3).`;

  const response = await model.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(userPrompt),
  ]);

  const rawText = typeof response.content === 'string'
    ? response.content
    : Array.isArray(response.content)
      ? response.content.map((p) => (typeof p === 'string' ? p : p?.text || '')).join('')
      : '';

  const cleaned = rawText.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  const parsed = JSON.parse(cleaned);

  if (!Array.isArray(parsed) || parsed.length < QUESTIONS_PER_TEST) {
    throw new Error('AI returned incomplete question set');
  }

  return parsed.slice(0, QUESTIONS_PER_TEST).map((q, idx) => {
    const opts = Array.isArray(q.options) && q.options.length === 4 ? q.options : ['A', 'B', 'C', 'D'];
    const cIdx = Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 3 ? q.correctIndex : 0;
    return {
      id: testDef.testNumber * 1000 + idx + 1 + (Date.now() % 100),
      question: String(q.question || '').trim(),
      options: opts.map((o) => String(o)),
      correctIndex: cIdx,
      explanation: String(q.explanation || 'Review the chart context and risk rules carefully.').trim(),
    };
  });
}

function getShuffledFallbackQuestions(testNumber) {
  const pool = FALLBACK_POOLS[testNumber] || FALLBACK_POOLS[1];
  return shuffleArray(pool).slice(0, QUESTIONS_PER_TEST);
}

/**
 * Generates 6 fresh, non-repeating pure English MCQs for the requested testNumber
 * and caches the answer key for grading on submit.
 */
async function getSanitizedQuestions(testNumber = 1, userId = null, difficulty = 'easy') {
  const testDef = getTestDefinition(testNumber);
  if (!testDef) return null;

  let questions;
  let source = 'ai-generated';

  try {
    questions = await generateFreshAiQuestions(testDef, difficulty);
  } catch (error) {
    console.warn(`AI question generation fallback for Test ${testNumber} (${difficulty}): ${error.message}`);
    source = 'shuffled-fallback-pool';
    questions = getShuffledFallbackQuestions(testDef.testNumber);
  }

  const attemptId = crypto.randomUUID();
  issuedSessions.set(attemptId, {
    testNumber: testDef.testNumber,
    title: testDef.title,
    questions,
    createdAt: Date.now(),
  });

  const sessionKey = `${userId || 'anon'}:${testDef.testNumber}`;
  latestKeyMap.set(sessionKey, attemptId);

  // Prevent unbounded memory growth
  if (issuedSessions.size > 500) {
    const oldestKey = issuedSessions.keys().next().value;
    issuedSessions.delete(oldestKey);
  }

  return {
    attemptId,
    testNumber: testDef.testNumber,
    title: testDef.title,
    difficulty,
    isPro: testDef.isPro,
    requiredPercentage: REQUIRED_PASS_PERCENTAGE,
    source,
    questions: questions.map(({ id, question, options }) => ({
      id,
      question,
      options,
    })),
  };
}

/**
 * Grades user answers for a given testNumber (requiring >= 90% to pass),
 * saves to test_results, and returns scorecard + breakdown.
 */
async function gradeAndSaveTest(userId, testNumber, answers, attemptId = null) {
  const testDef = getTestDefinition(testNumber);
  if (!testDef) {
    throw new Error(`Invalid testNumber: ${testNumber}. Valid tests are 1 to 4.`);
  }

  const resolvedAttemptId =
    attemptId ||
    latestKeyMap.get(`${userId}:${testDef.testNumber}`) ||
    latestKeyMap.get(`anon:${testDef.testNumber}`);

  const session = resolvedAttemptId ? issuedSessions.get(resolvedAttemptId) : null;
  const activeQuestions =
    session && session.testNumber === testDef.testNumber
      ? session.questions
      : FALLBACK_POOLS[testDef.testNumber].slice(0, QUESTIONS_PER_TEST);

  let score = 0;
  const totalQuestions = activeQuestions.length;

  const explanations = activeQuestions.map((q, index) => {
    let selectedIndex = null;

    if (Array.isArray(answers)) {
      const entry = answers[index];
      if (entry && typeof entry === 'object' && 'selectedIndex' in entry) {
        const matched = answers.find((a) => Number(a.questionId) === q.id);
        selectedIndex = matched ? Number(matched.selectedIndex) : null;
      } else if (entry !== undefined && entry !== null) {
        selectedIndex = Number(entry);
      }
    } else {
      const val = answers[q.id] ?? answers[String(q.id)];
      if (val !== undefined && val !== null) {
        selectedIndex = Number(val);
      }
    }

    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) score += 1;

    return {
      id: q.id,
      question: q.question,
      options: q.options,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const percentage = Number(((score / totalQuestions) * 100).toFixed(2));
  const passed = percentage >= REQUIRED_PASS_PERCENTAGE;

  const row = await prisma.testResult.create({
    data: {
      userId,
      testNumber: testDef.testNumber,
      topic: testDef.title,
      score,
      totalQuestions,
      percentage,
    },
  });

  return {
    passed,
    requiredPercentage: REQUIRED_PASS_PERCENTAGE,
    scorecard: {
      id: row.id,
      test_number: row.testNumber,
      testNumber: row.testNumber,
      topic: row.topic,
      score: row.score,
      total_questions: row.totalQuestions,
      totalQuestions: row.totalQuestions,
      percentage: Number(row.percentage),
      requiredPercentage: REQUIRED_PASS_PERCENTAGE,
      status: passed ? 'PASS' : 'FAIL',
      passed,
      created_at: row.createdAt,
      createdAt: row.createdAt,
    },
    explanations,
  };
}

/**
 * Fetches past test attempts for a specific user via Prisma.
 */
async function getTestResults(userId) {
  const rows = await prisma.testResult.findMany({
    where: { userId },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });

  return rows.map((r) => ({
    id: r.id,
    test_number: r.testNumber,
    topic: r.topic,
    score: r.score,
    total_questions: r.totalQuestions,
    percentage: Number(r.percentage),
    created_at: r.createdAt,
  }));
}

module.exports = {
  TEST_TOPICS,
  DIFFICULTY_LEVELS,
  FALLBACK_POOLS,
  REQUIRED_PASS_PERCENTAGE,
  getTestDefinition,
  getSanitizedQuestions,
  gradeAndSaveTest,
  getTestResults,
};
