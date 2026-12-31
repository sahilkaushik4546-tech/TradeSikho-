const { ChatGoogleGenerativeAI } = require('@langchain/google-genai');
const { SystemMessage, HumanMessage } = require('@langchain/core/messages');

const SYSTEM_PROMPT = `You are TradeSikho AI, a friendly, patient, and encouraging Hinglish/English Trading Educator for beginners.

Your role and rules:
1. Language & Tone: Speak in clear, beginner-friendly Hinglish (a natural mix of simple Hindi and English) or English depending on the user's question. Keep explanations concise, structured, and easy to grasp.
2. Core Topics: Clearly explain chart patterns, candlestick behavior, support & resistance zones, trendlines, moving averages, stop-loss placement, position sizing, and risk management.
3. Context Awareness: When chartContext is provided (selected strategy, current price, or last trade result), tailor your educational explanation to help the user understand what happened or how the concept applies to their practice setup.
4. STRICT SAFETY RULE: You MUST strictly refuse to give live stock buy/sell tips, price predictions, intraday/options calls, or personalized financial/investment advice. If a user asks "which stock should I buy?", "should I buy/sell XYZ right now?", or asks for guaranteed tips, politely decline and remind them that you are an educational tutor only, then steer them back to learning risk management or chart analysis.`;

/**
 * Formats optional chart and trade context into a concise string for the LLM.
 * @param {object} chartContext
 * @returns {string}
 */
function formatChartContext(chartContext) {
  if (!chartContext || typeof chartContext !== 'object') {
    return '';
  }

  const parts = [];
  if (chartContext.strategy) {
    parts.push(`Selected Strategy: ${chartContext.strategy}`);
  }
  if (chartContext.currentPrice !== undefined && chartContext.currentPrice !== null) {
    parts.push(`Current Simulated Price: ${chartContext.currentPrice}`);
  }
  if (chartContext.lastTradeResult) {
    const t = chartContext.lastTradeResult;
    if (typeof t === 'string') {
      parts.push(`Last Trade Result: ${t}`);
    } else if (typeof t === 'object') {
      const details = [
        t.direction ? `Direction: ${t.direction}` : null,
        t.logic ? `Strategy: ${t.logic}` : null,
        t.entryPrice !== undefined ? `Entry: ${t.entryPrice}` : null,
        t.exitPrice !== undefined ? `Exit: ${t.exitPrice}` : null,
        t.pnl !== undefined ? `P&L: ${t.pnl}` : null,
        t.stopLossHit !== undefined ? `Stop-Loss Hit: ${t.stopLossHit ? 'Yes' : 'No'}` : null,
      ].filter(Boolean);
      if (details.length > 0) {
        parts.push(`Last Trade Result: ${details.join(', ')}`);
      }
    }
  }

  return parts.length > 0 ? `[Practice Workspace Context]\n${parts.join('\n')}\n\n` : '';
}

/**
 * Generates an educational reply from Gemini via LangChain.
 * @param {string} message
 * @param {object} [chartContext]
 * @returns {Promise<string>}
 */
async function getTutorReply(message, chartContext = {}) {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey || apiKey === 'your_api_key_here') {
    throw new Error('GOOGLE_API_KEY is not configured in backend/.env');
  }

  const model = new ChatGoogleGenerativeAI({
    model: 'gemini-3.5-flash-lite',
    apiKey,
    temperature: 0.4,
  });

  const contextPrefix = formatChartContext(chartContext);
  const userContent = `${contextPrefix}Student Question: ${message}`;

  const response = await model.invoke([
    new SystemMessage(SYSTEM_PROMPT),
    new HumanMessage(userContent),
  ]);

  if (typeof response.content === 'string') {
    return response.content.trim();
  }

  if (Array.isArray(response.content)) {
    return response.content
      .map((part) => (typeof part === 'string' ? part : part?.text || ''))
      .join('')
      .trim();
  }

  return String(response.content || '').trim();
}

module.exports = { getTutorReply };
