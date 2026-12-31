/**
 * TradeSikho 30-Chapter Institutional Price Action & Risk Mastery Curriculum
 * Modules 1–5 | Bilingual (English `en` & Hinglish `hi`) | Custom SVG Diagrams
 */
(function (global) {
  'use strict';

  const SVGS = {
    1: `<svg viewBox="0 0 640 180" class="w-full h-auto max-h-[180px]" role="img" aria-label="Order Book Bids and Asks Liquidity">
      <rect x="40" y="24" width="250" height="132" rx="10" fill="rgba(16,185,129,0.08)" stroke="#10b981" />
      <text x="165" y="46" fill="#34d399" font-size="12" font-weight="700" text-anchor="middle">BIDS (BUY ORDERS / DEMAND)</text>
      <rect x="60" y="60" width="190" height="18" rx="3" fill="rgba(16,185,129,0.35)" /><text x="70" y="73" fill="#e2e8f0" font-size="10">₹2,499.50 — 1,250 Qty</text>
      <rect x="60" y="84" width="150" height="18" rx="3" fill="rgba(16,185,129,0.28)" /><text x="70" y="97" fill="#e2e8f0" font-size="10">₹2,499.00 — 900 Qty</text>
      <rect x="60" y="108" width="210" height="18" rx="3" fill="rgba(16,185,129,0.45)" /><text x="70" y="121" fill="#ffffff" font-size="10" font-weight="700">₹2,498.50 — 4,800 Qty (Support)</text>
      <rect x="350" y="24" width="250" height="132" rx="10" fill="rgba(244,63,94,0.08)" stroke="#f43f5e" />
      <text x="475" y="46" fill="#fb7185" font-size="12" font-weight="700" text-anchor="middle">ASKS (SELL ORDERS / SUPPLY)</text>
      <rect x="370" y="60" width="140" height="18" rx="3" fill="rgba(244,63,94,0.28)" /><text x="380" y="73" fill="#e2e8f0" font-size="10">₹2,500.00 — 820 Qty</text>
      <rect x="370" y="84" width="175" height="18" rx="3" fill="rgba(244,63,94,0.35)" /><text x="380" y="97" fill="#e2e8f0" font-size="10">₹2,500.50 — 1,400 Qty</text>
      <rect x="370" y="108" width="210" height="18" rx="3" fill="rgba(244,63,94,0.45)" /><text x="380" y="121" fill="#ffffff" font-size="10" font-weight="700">₹2,501.00 — 5,100 Qty (Resistance)</text>
      <text x="320" y="172" fill="#94a3b8" font-size="10" text-anchor="middle">Spread = Best Ask (₹2,500.00) − Best Bid (₹2,499.50) = ₹0.50</text>
    </svg>`,

    2: `<svg viewBox="0 0 640 190" class="w-full h-auto max-h-[190px]" role="img" aria-label="Bullish and Bearish Candlestick Anatomy">
      <line x1="160" y1="22" x2="160" y2="168" stroke="#10b981" stroke-width="2.5" />
      <rect x="136" y="54" width="48" height="82" rx="4" fill="#10b981" />
      <text x="160" y="16" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">High</text>
      <text x="200" y="58" fill="#34d399" font-size="11" font-weight="700">Close</text>
      <text x="200" y="136" fill="#34d399" font-size="11" font-weight="700">Open</text>
      <text x="160" y="183" fill="#94a3b8" font-size="11" text-anchor="middle">Bullish (Close &gt; Open)</text>
      <line x1="460" y1="22" x2="460" y2="168" stroke="#f43f5e" stroke-width="2.5" />
      <rect x="436" y="54" width="48" height="82" rx="4" fill="#f43f5e" />
      <text x="460" y="16" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">High</text>
      <text x="500" y="58" fill="#fb7185" font-size="11" font-weight="700">Open</text>
      <text x="500" y="136" fill="#fb7185" font-size="11" font-weight="700">Close</text>
      <text x="460" y="183" fill="#94a3b8" font-size="11" text-anchor="middle">Bearish (Close &lt; Open)</text>
    </svg>`,

    3: `<svg viewBox="0 0 640 190" class="w-full h-auto max-h-[190px]" role="img" aria-label="Higher Highs Higher Lows Uptrend vs Lower Highs Lower Lows Downtrend">
      <polyline points="35,145 95,88 145,115 215,52 270,80 335,28" fill="none" stroke="#10b981" stroke-width="3" />
      <circle cx="95" cy="88" r="4" fill="#34d399" /><text x="95" y="76" fill="#34d399" font-size="10" font-weight="700" text-anchor="middle">HH</text>
      <circle cx="145" cy="115" r="4" fill="#34d399" /><text x="145" y="132" fill="#34d399" font-size="10" font-weight="700" text-anchor="middle">HL</text>
      <circle cx="215" cy="52" r="4" fill="#34d399" /><text x="215" y="40" fill="#34d399" font-size="10" font-weight="700" text-anchor="middle">HH</text>
      <circle cx="270" cy="80" r="4" fill="#34d399" /><text x="270" y="96" fill="#34d399" font-size="10" font-weight="700" text-anchor="middle">HL</text>
      <text x="180" y="168" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Uptrend (Look for BUY)</text>
      <polyline points="370,35 425,95 475,65 535,130 580,102 615,155" fill="none" stroke="#f43f5e" stroke-width="3" />
      <circle cx="425" cy="95" r="4" fill="#fb7185" /><text x="425" y="112" fill="#fb7185" font-size="10" font-weight="700" text-anchor="middle">LL</text>
      <circle cx="475" cy="65" r="4" fill="#fb7185" /><text x="475" y="54" fill="#fb7185" font-size="10" font-weight="700" text-anchor="middle">LH</text>
      <circle cx="535" cy="130" r="4" fill="#fb7185" /><text x="535" y="147" fill="#fb7185" font-size="10" font-weight="700" text-anchor="middle">LL</text>
      <text x="495" y="168" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Downtrend (Look for SELL)</text>
    </svg>`,

    4: `<svg viewBox="0 0 640 190" class="w-full h-auto max-h-[190px]" role="img" aria-label="Support Resistance and Role Reversal">
      <rect x="40" y="34" width="560" height="22" fill="rgba(244,63,94,0.16)" stroke="rgba(244,63,94,0.4)" />
      <text x="54" y="49" fill="#fb7185" font-size="10" font-weight="700">SUPPLY / RESISTANCE ZONE</text>
      <rect x="40" y="132" width="560" height="22" fill="rgba(16,185,129,0.16)" stroke="rgba(16,185,129,0.4)" />
      <text x="54" y="147" fill="#34d399" font-size="10" font-weight="700">DEMAND / SUPPORT ZONE</text>
      <polyline points="60,136 140,52 215,134 295,54 355,95 405,22 455,46 545,14" fill="none" stroke="#e2e8f0" stroke-width="2.5" />
      <circle cx="455" cy="46" r="5" fill="#22d3ee" />
      <text x="470" y="70" fill="#22d3ee" font-size="10" font-weight="700">Role Reversal Retest</text>
    </svg>`,

    5: `<svg viewBox="0 0 640 190" class="w-full h-auto max-h-[190px]" role="img" aria-label="2 Percent Risk Rule and 1:2 Risk to Reward">
      <rect x="120" y="28" width="380" height="82" fill="rgba(16,185,129,0.14)" stroke="rgba(16,185,129,0.35)" />
      <rect x="120" y="110" width="380" height="42" fill="rgba(244,63,94,0.16)" stroke="rgba(244,63,94,0.35)" />
      <line x1="100" y1="28" x2="520" y2="28" stroke="#10b981" stroke-width="2" />
      <line x1="100" y1="110" x2="520" y2="110" stroke="#3b82f6" stroke-width="2.5" />
      <line x1="100" y1="152" x2="520" y2="152" stroke="#f43f5e" stroke-width="2" stroke-dasharray="5 4" />
      <text x="310" y="74" fill="#34d399" font-size="12" font-weight="700" text-anchor="middle">REWARD ZONE (+2R Target)</text>
      <text x="310" y="135" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">RISK ZONE (-1R / Max 2% Capital)</text>
    </svg>`,

    6: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Standard Doji vs Long-Legged Doji">
      <line x1="180" y1="45" x2="180" y2="135" stroke="#e2e8f0" stroke-width="2.5" />
      <line x1="158" y1="90" x2="202" y2="90" stroke="#fbbf24" stroke-width="4" />
      <text x="180" y="158" fill="#fbbf24" font-size="11" font-weight="700" text-anchor="middle">Standard Doji (Open = Close)</text>
      <line x1="450" y1="18" x2="450" y2="158" stroke="#e2e8f0" stroke-width="2.5" />
      <line x1="428" y1="88" x2="472" y2="88" stroke="#22d3ee" stroke-width="4" />
      <text x="450" y="175" fill="#22d3ee" font-size="11" font-weight="700" text-anchor="middle">Long-Legged Doji (High Volatility Indecision)</text>
    </svg>`,

    7: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Dragonfly Doji vs Gravestone Doji">
      <line x1="175" y1="36" x2="175" y2="146" stroke="#10b981" stroke-width="3" />
      <line x1="152" y1="36" x2="198" y2="36" stroke="#34d399" stroke-width="5" />
      <text x="175" y="168" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Dragonfly Doji (Bullish Rejection at Low)</text>
      <line x1="465" y1="30" x2="465" y2="140" stroke="#f43f5e" stroke-width="3" />
      <line x1="442" y1="140" x2="488" y2="140" stroke="#fb7185" stroke-width="5" />
      <text x="465" y="168" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Gravestone Doji (Bearish Rejection at High)</text>
    </svg>`,

    8: `<svg viewBox="0 0 640 190" class="w-full h-auto max-h-[190px]" role="img" aria-label="Hammer Candlestick at Downtrend Support">
      <rect x="110" y="34" width="16" height="44" fill="#f43f5e" rx="2" />
      <rect x="150" y="68" width="16" height="44" fill="#f43f5e" rx="2" />
      <line x1="220" y1="90" x2="220" y2="155" stroke="#10b981" stroke-width="2.5" />
      <rect x="210" y="90" width="20" height="20" fill="#10b981" rx="2" />
      <line x1="80" y1="155" x2="540" y2="155" stroke="#10b981" stroke-dasharray="5 4" />
      <text x="220" y="175" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Hammer (2x+ Lower Wick at Support)</text>
      <rect x="275" y="65" width="16" height="36" fill="#10b981" rx="2" />
      <text x="340" y="82" fill="#22d3ee" font-size="11" font-weight="700">Confirmation Candle → Entry</text>
    </svg>`,

    9: `<svg viewBox="0 0 640 190" class="w-full h-auto max-h-[190px]" role="img" aria-label="Inverted Hammer at Downtrend Bottom">
      <rect x="110" y="35" width="16" height="44" fill="#f43f5e" rx="2" />
      <rect x="150" y="74" width="16" height="42" fill="#f43f5e" rx="2" />
      <line x1="220" y1="68" x2="220" y2="136" stroke="#10b981" stroke-width="2.5" />
      <rect x="210" y="116" width="20" height="18" fill="#10b981" rx="2" />
      <line x1="80" y1="142" x2="540" y2="142" stroke="#10b981" stroke-dasharray="5 4" />
      <text x="220" y="165" fill="#fbbf24" font-size="11" font-weight="700" text-anchor="middle">Inverted Hammer (Upper Wick Test)</text>
      <rect x="280" y="82" width="18" height="36" fill="#10b981" rx="2" />
      <text x="415" y="96" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Mandatory Green Confirmation</text>
    </svg>`,

    10: `<svg viewBox="0 0 640 190" class="w-full h-auto max-h-[190px]" role="img" aria-label="Hanging Man at Uptrend Top">
      <rect x="110" y="100" width="16" height="42" fill="#10b981" rx="2" />
      <rect x="150" y="64" width="16" height="42" fill="#10b981" rx="2" />
      <line x1="220" y1="45" x2="220" y2="112" stroke="#f43f5e" stroke-width="2.5" />
      <rect x="210" y="45" width="20" height="20" fill="#f43f5e" rx="2" />
      <line x1="80" y1="40" x2="540" y2="40" stroke="#f43f5e" stroke-dasharray="5 4" />
      <text x="220" y="132" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Hanging Man (Warning at Top)</text>
      <rect x="280" y="62" width="18" height="45" fill="#f43f5e" rx="2" />
      <text x="425" y="88" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Red Confirmation Close Below</text>
    </svg>`,

    11: `<svg viewBox="0 0 640 190" class="w-full h-auto max-h-[190px]" role="img" aria-label="Shooting Star at Resistance">
      <rect x="110" y="98" width="16" height="42" fill="#10b981" rx="2" />
      <rect x="150" y="62" width="16" height="42" fill="#10b981" rx="2" />
      <line x1="220" y1="20" x2="220" y2="82" stroke="#f43f5e" stroke-width="2.5" />
      <rect x="210" y="64" width="20" height="18" fill="#f43f5e" rx="2" />
      <line x1="80" y1="22" x2="540" y2="22" stroke="#f43f5e" stroke-dasharray="5 4" />
      <text x="220" y="106" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Shooting Star (Upper Rejection)</text>
      <rect x="280" y="80" width="18" height="46" fill="#f43f5e" rx="2" />
      <text x="420" y="106" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">SELL Entry + SL Above Wick High</text>
    </svg>`,

    12: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Bullish and Bearish Marubozu">
      <rect x="155" y="28" width="44" height="110" rx="3" fill="#10b981" />
      <text x="177" y="162" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Bullish Marubozu (No Wicks • Pure Buying)</text>
      <rect x="440" y="28" width="44" height="110" rx="3" fill="#f43f5e" />
      <text x="462" y="162" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Bearish Marubozu (No Wicks • Pure Selling)</text>
    </svg>`,

    13: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Spinning Tops Consolidation">
      <line x1="190" y1="36" x2="190" y2="140" stroke="#10b981" stroke-width="2" />
      <rect x="178" y="76" width="24" height="24" rx="2" fill="#10b981" />
      <line x1="270" y1="40" x2="270" y2="138" stroke="#f43f5e" stroke-width="2" />
      <rect x="258" y="74" width="24" height="24" rx="2" fill="#f43f5e" />
      <line x1="350" y1="34" x2="350" y2="142" stroke="#10b981" stroke-width="2" />
      <rect x="338" y="78" width="24" height="22" rx="2" fill="#10b981" />
      <text x="270" y="165" fill="#fbbf24" font-size="11" font-weight="700" text-anchor="middle">Spinning Tops = Pause / Low-Conviction Consolidation</text>
    </svg>`,

    14: `<svg viewBox="0 0 640 190" class="w-full h-auto max-h-[190px]" role="img" aria-label="Location Context Rule">
      <rect x="40" y="25" width="250" height="140" rx="10" fill="rgba(244,63,94,0.08)" stroke="#f43f5e" />
      <text x="165" y="48" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">MID-RANGE (NO ZONE = LOW ODDS)</text>
      <line x1="165" y1="75" x2="165" y2="128" stroke="#94a3b8" stroke-width="2" />
      <rect x="155" y="75" width="20" height="18" fill="#10b981" rx="2" />
      <text x="165" y="150" fill="#94a3b8" font-size="10" text-anchor="middle">Hammer in middle often fails</text>
      <rect x="340" y="25" width="260" height="140" rx="10" fill="rgba(16,185,129,0.08)" stroke="#10b981" />
      <text x="470" y="48" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">AT KEY SUPPORT (HIGH ODDS)</text>
      <line x1="365" y1="132" x2="575" y2="132" stroke="#10b981" stroke-width="2" stroke-dasharray="5 3" />
      <line x1="470" y1="78" x2="470" y2="132" stroke="#10b981" stroke-width="2.5" />
      <rect x="460" y="78" width="20" height="18" fill="#10b981" rx="2" />
      <text x="470" y="152" fill="#34d399" font-size="10" font-weight="700" text-anchor="middle">Location + Pattern = Institutional Edge</text>
    </svg>`,

    15: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Bullish and Bearish Engulfing">
      <rect x="135" y="68" width="22" height="44" fill="#f43f5e" rx="2" />
      <rect x="168" y="44" width="32" height="84" fill="#10b981" rx="2" />
      <text x="168" y="156" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Bullish Engulfing</text>
      <rect x="435" y="68" width="22" height="44" fill="#10b981" rx="2" />
      <rect x="468" y="44" width="32" height="84" fill="#f43f5e" rx="2" />
      <text x="468" y="156" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Bearish Engulfing</text>
    </svg>`,

    16: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Morning Star and Evening Star">
      <rect x="90" y="42" width="22" height="68" fill="#f43f5e" rx="2" />
      <rect x="128" y="114" width="18" height="16" fill="#fbbf24" rx="2" />
      <rect x="162" y="46" width="22" height="64" fill="#10b981" rx="2" />
      <text x="138" y="158" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Morning Star (Bottom)</text>
      <rect x="430" y="54" width="22" height="68" fill="#10b981" rx="2" />
      <rect x="468" y="32" width="18" height="16" fill="#fbbf24" rx="2" />
      <rect x="502" y="50" width="22" height="70" fill="#f43f5e" rx="2" />
      <text x="478" y="158" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Evening Star (Top)</text>
    </svg>`,

    17: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Bullish and Bearish Harami Inside Bar">
      <rect x="135" y="38" width="32" height="92" fill="#f43f5e" rx="2" />
      <rect x="178" y="66" width="18" height="36" fill="#10b981" rx="2" />
      <text x="165" y="156" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Bullish Harami (Inside Bar)</text>
      <rect x="435" y="38" width="32" height="92" fill="#10b981" rx="2" />
      <rect x="478" y="66" width="18" height="36" fill="#f43f5e" rx="2" />
      <text x="465" y="156" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Bearish Harami (Inside Bar)</text>
    </svg>`,

    18: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Piercing Line and Dark Cloud Cover">
      <rect x="130" y="38" width="26" height="82" fill="#f43f5e" rx="2" />
      <line x1="115" y1="79" x2="210" y2="79" stroke="#94a3b8" stroke-dasharray="4 3" />
      <rect x="168" y="56" width="26" height="72" fill="#10b981" rx="2" />
      <text x="160" y="158" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Piercing Line (&gt;50% Close)</text>
      <rect x="430" y="48" width="26" height="82" fill="#10b981" rx="2" />
      <line x1="415" y1="89" x2="510" y2="89" stroke="#94a3b8" stroke-dasharray="4 3" />
      <rect x="468" y="38" width="26" height="72" fill="#f43f5e" rx="2" />
      <text x="460" y="158" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Dark Cloud Cover (&gt;50% Down)</text>
    </svg>`,

    19: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Tweezer Tops and Tweezer Bottoms">
      <line x1="110" y1="36" x2="220" y2="36" stroke="#f43f5e" stroke-dasharray="5 3" />
      <rect x="130" y="44" width="22" height="65" fill="#10b981" rx="2" />
      <line x1="141" y1="36" x2="141" y2="44" stroke="#10b981" stroke-width="2.5" />
      <rect x="168" y="44" width="22" height="65" fill="#f43f5e" rx="2" />
      <line x1="179" y1="36" x2="179" y2="44" stroke="#f43f5e" stroke-width="2.5" />
      <text x="162" y="148" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Tweezer Top (Equal Highs)</text>
      <line x1="410" y1="126" x2="520" y2="126" stroke="#10b981" stroke-dasharray="5 3" />
      <rect x="430" y="52" width="22" height="65" fill="#f43f5e" rx="2" />
      <line x1="441" y1="117" x2="441" y2="126" stroke="#f43f5e" stroke-width="2.5" />
      <rect x="468" y="52" width="22" height="65" fill="#10b981" rx="2" />
      <line x1="479" y1="117" x2="479" y2="126" stroke="#10b981" stroke-width="2.5" />
      <text x="462" y="148" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Tweezer Bottom (Equal Lows)</text>
    </svg>`,

    20: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Three White Soldiers and Three Black Crows">
      <rect x="90" y="96" width="22" height="40" fill="#10b981" rx="2" />
      <rect x="122" y="68" width="22" height="44" fill="#10b981" rx="2" />
      <rect x="154" y="38" width="22" height="46" fill="#10b981" rx="2" />
      <text x="132" y="162" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Three White Soldiers</text>
      <rect x="440" y="36" width="22" height="44" fill="#f43f5e" rx="2" />
      <rect x="472" y="64" width="22" height="44" fill="#f43f5e" rx="2" />
      <rect x="504" y="94" width="22" height="44" fill="#f43f5e" rx="2" />
      <text x="482" y="162" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Three Black Crows</text>
    </svg>`,

    21: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Double Top M-Pattern and Double Bottom W-Pattern">
      <polyline points="45,130 95,42 150,95 205,42 265,148" fill="none" stroke="#f43f5e" stroke-width="3" />
      <line x1="40" y1="95" x2="275" y2="95" stroke="#94a3b8" stroke-dasharray="4 3" />
      <text x="155" y="168" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Double Top (M) • Neckline Breakdown</text>
      <polyline points="365,45 415,132 470,82 525,132 585,30" fill="none" stroke="#10b981" stroke-width="3" />
      <line x1="360" y1="82" x2="595" y2="82" stroke="#94a3b8" stroke-dasharray="4 3" />
      <text x="475" y="168" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Double Bottom (W) • Neckline Breakout</text>
    </svg>`,

    22: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Head and Shoulders Pattern">
      <polyline points="40,122 85,68 125,112 175,26 225,112 265,68 315,148" fill="none" stroke="#f43f5e" stroke-width="3" />
      <line x1="40" y1="112" x2="315" y2="112" stroke="#fbbf24" stroke-dasharray="4 3" />
      <text x="175" y="170" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Head &amp; Shoulders (Bearish)</text>
      <polyline points="355,58 400,112 440,68 490,152 540,68 580,112 620,30" fill="none" stroke="#10b981" stroke-width="3" />
      <line x1="355" y1="68" x2="620" y2="68" stroke="#fbbf24" stroke-dasharray="4 3" />
      <text x="490" y="170" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Inverse H&amp;S (Bullish)</text>
    </svg>`,

    23: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Ascending and Symmetrical Triangles">
      <line x1="50" y1="48" x2="260" y2="48" stroke="#f43f5e" stroke-width="2" />
      <line x1="50" y1="138" x2="260" y2="48" stroke="#10b981" stroke-width="2" />
      <polyline points="60,130 110,50 150,95 200,50 245,25" fill="none" stroke="#e2e8f0" stroke-width="2.5" />
      <text x="155" y="165" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Ascending Triangle (Bullish Bias)</text>
      <line x1="370" y1="36" x2="580" y2="92" stroke="#f43f5e" stroke-width="2" />
      <line x1="370" y1="148" x2="580" y2="92" stroke="#10b981" stroke-width="2" />
      <polyline points="385,138 430,54 475,118 525,74 585,48" fill="none" stroke="#e2e8f0" stroke-width="2.5" />
      <text x="475" y="165" fill="#22d3ee" font-size="11" font-weight="700" text-anchor="middle">Symmetrical Triangle (Breakout Side)</text>
    </svg>`,

    24: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Bull Flag Continuation">
      <line x1="90" y1="150" x2="170" y2="45" stroke="#10b981" stroke-width="5" />
      <text x="115" y="102" fill="#34d399" font-size="11" font-weight="700">Flagpole</text>
      <polygon points="170,45 310,68 310,104 170,82" fill="rgba(6,182,212,0.12)" stroke="#06b6d4" stroke-width="2" />
      <polyline points="175,52 215,76 250,62 295,88 380,24" fill="none" stroke="#e2e8f0" stroke-width="2.5" />
      <text x="380" y="16" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Flag Breakout ↑</text>
      <text x="240" y="155" fill="#94a3b8" font-size="11" text-anchor="middle">Low-Volume Consolidation Channel</text>
    </svg>`,

    25: `<svg viewBox="0 0 640 190" class="w-full h-auto max-h-[190px]" role="img" aria-label="Fake Breakout Bull Trap vs Retest">
      <line x1="40" y1="75" x2="600" y2="75" stroke="#f43f5e" stroke-width="2" stroke-dasharray="6 4" />
      <line x1="150" y1="32" x2="150" y2="112" stroke="#f43f5e" stroke-width="2.5" />
      <rect x="142" y="80" width="16" height="30" fill="#f43f5e" rx="2" />
      <text x="150" y="22" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">BULL TRAP (Wick Above, Close Below)</text>
      <rect x="420" y="42" width="16" height="46" fill="#10b981" rx="2" />
      <rect x="452" y="54" width="14" height="20" fill="#f43f5e" rx="2" />
      <rect x="480" y="24" width="16" height="36" fill="#10b981" rx="2" />
      <text x="455" y="16" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">WAIT FOR RETEST &amp; VOLUME</text>
    </svg>`,

    26: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Volume Confirmation vs Weak Move">
      <rect x="80" y="88" width="16" height="24" fill="#10b981" />
      <rect x="115" y="54" width="16" height="42" fill="#10b981" />
      <rect x="80" y="142" width="16" height="18" fill="#475569" />
      <rect x="115" y="116" width="16" height="44" fill="#10b981" />
      <text x="115" y="176" fill="#34d399" font-size="11" font-weight="700" text-anchor="middle">Real Move = Price Up + Volume Spike</text>
      <rect x="430" y="58" width="16" height="36" fill="#10b981" />
      <rect x="465" y="44" width="16" height="26" fill="#10b981" />
      <rect x="430" y="140" width="16" height="20" fill="#475569" />
      <rect x="465" y="148" width="16" height="12" fill="#f43f5e" />
      <text x="465" y="176" fill="#fb7185" font-size="11" font-weight="700" text-anchor="middle">Weak Move = Price Up + Shrinking Volume</text>
    </svg>`,

    27: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="20 50 and 200 EMA Dynamic Support">
      <path d="M 40 155 Q 250 138 600 95" fill="none" stroke="#f59e0b" stroke-width="2.5" />
      <text x="530" y="115" fill="#fbbf24" font-size="10" font-weight="700">200 EMA (Long-Term)</text>
      <path d="M 40 140 Q 250 112 600 65" fill="none" stroke="#a855f7" stroke-width="2.5" />
      <text x="530" y="80" fill="#c084fc" font-size="10" font-weight="700">50 EMA (Swing)</text>
      <path d="M 40 125 Q 250 88 600 35" fill="none" stroke="#06b6d4" stroke-width="3" />
      <text x="530" y="30" fill="#22d3ee" font-size="10" font-weight="700">20 EMA (Momentum)</text>
    </svg>`,

    28: `<svg viewBox="0 0 640 190" class="w-full h-auto max-h-[190px]" role="img" aria-label="RSI Bullish Divergence">
      <polyline points="60,40 160,82 260,52 370,100 520,35" fill="none" stroke="#e2e8f0" stroke-width="2.5" />
      <line x1="160" y1="82" x2="370" y2="100" stroke="#f43f5e" stroke-dasharray="4 3" />
      <text x="45" y="22" fill="#94a3b8" font-size="10" font-weight="700">PRICE: Lower Low</text>
      <polyline points="60,145 160,178 260,148 370,162 520,132" fill="none" stroke="#22d3ee" stroke-width="2.5" />
      <line x1="160" y1="178" x2="370" y2="162" stroke="#10b981" stroke-dasharray="4 3" />
      <text x="45" y="130" fill="#22d3ee" font-size="10" font-weight="700">RSI (14): Higher Low = Bullish Divergence</text>
    </svg>`,

    29: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="Multi-Timeframe Top-Down Alignment">
      <rect x="25" y="24" width="175" height="135" rx="10" fill="rgba(16,185,129,0.08)" stroke="#10b981" />
      <text x="112" y="48" fill="#34d399" font-size="12" font-weight="700" text-anchor="middle">1D: Primary Trend</text>
      <polyline points="45,130 85,100 115,114 175,62" fill="none" stroke="#10b981" stroke-width="3" />
      <rect x="235" y="24" width="175" height="135" rx="10" fill="rgba(6,182,212,0.08)" stroke="#06b6d4" />
      <text x="322" y="48" fill="#22d3ee" font-size="12" font-weight="700" text-anchor="middle">1H: Key Zone</text>
      <polyline points="255,72 295,120 335,102 375,82" fill="none" stroke="#22d3ee" stroke-width="2.5" />
      <rect x="445" y="24" width="170" height="135" rx="10" fill="rgba(245,158,11,0.08)" stroke="#f59e0b" />
      <text x="530" y="48" fill="#fbbf24" font-size="12" font-weight="700" text-anchor="middle">15m: Sniper Entry</text>
      <rect x="490" y="88" width="12" height="28" fill="#10b981" rx="2" />
      <rect x="520" y="64" width="12" height="28" fill="#10b981" rx="2" />
    </svg>`,

    30: `<svg viewBox="0 0 640 185" class="w-full h-auto max-h-[185px]" role="img" aria-label="30-Trade Journal and Trading Psychology">
      <rect x="45" y="28" width="255" height="128" rx="10" fill="rgba(16,185,129,0.10)" stroke="#10b981" />
      <text x="172" y="54" fill="#34d399" font-size="12" font-weight="700" text-anchor="middle">30-TRADE JOURNAL DISCIPLINE</text>
      <text x="172" y="92" fill="#ffffff" font-size="16" font-weight="800" text-anchor="middle">Max 2% Risk • 1:2 R:R</text>
      <text x="172" y="128" fill="#34d399" font-size="11" text-anchor="middle">Consistent Edge Over Emotions</text>
      <rect x="340" y="28" width="255" height="128" rx="10" fill="rgba(244,63,94,0.10)" stroke="#f43f5e" />
      <text x="467" y="54" fill="#fb7185" font-size="12" font-weight="700" text-anchor="middle">FOMO &amp; REVENGE TRADING</text>
      <text x="467" y="92" fill="#ffffff" font-size="16" font-weight="800" text-anchor="middle">Oversizing • Moving SL</text>
      <text x="467" y="128" fill="#fb7185" font-size="11" text-anchor="middle">Capital Destruction Trap</text>
    </svg>`,
  };

  const MODULES = [
    { id: 1, en: 'Module 1: Foundations (Free)', hi: 'Module 1: Foundations (Free)' },
    { id: 2, en: 'Module 2: Single Candlestick Mastery', hi: 'Module 2: Single Candlestick Mastery' },
    { id: 3, en: 'Module 3: Multi-Candlestick Patterns', hi: 'Module 3: Multi-Candlestick Patterns' },
    { id: 4, en: 'Module 4: Chart Patterns & Traps', hi: 'Module 4: Chart Patterns aur Traps' },
    { id: 5, en: 'Module 5: Indicators, Volume & Pro Execution', hi: 'Module 5: Indicators, Volume aur Pro Execution' },
  ];

  const RAW_CHAPTERS = [
    [1, 1, true, 'How Stock Markets, Liquidity & Order Books Work', 'Stock Market, Liquidity aur Order Book Kaise Kaam Karte Hain',
      'Every price tick on NSE/BSE happens inside an electronic Order Book matching Buyers (Bids) and Sellers (Asks). High liquidity means tight spreads and smooth fills.',
      'Har price move NSE/BSE ke electronic Order Book mein Buyers (Bids) aur Sellers (Asks) ke match hone se hota hai. High liquidity mein spread kam hota hai.',
      'Institutions place large limit orders in clusters. When aggressive market buy orders consume all available Ask liquidity, price moves up rapidly.',
      'Bade institutions limit orders lagate hain. Jab aggressive buyers saare Ask orders kharid lete hain, tab price tezi se upar jaata hai.',
      'Trade high-liquidity stocks (Nifty 50 / Top Movers) where bid-ask spread is narrow. Confirm volume before entering; place SL outside liquidity clusters.',
      'Sirf high-liquidity stocks (Nifty 50 / Top Movers) trade karein jahan spread kam ho. Volume dekh kar entry lein aur SL liquidity zone ke bahar rakhein.',
      'Fails in illiquid small-caps where wide spreads and sudden circuit limits cause heavy slippage.',
      'Low-liquidity small-cap stocks mein fail hota hai jahan wide spread aur circuits ki wajah se slippage hota hai.'],

    [2, 1, true, 'Candlestick Anatomy (Open, High, Low, Close & Wicks)', 'Candlestick Anatomy (Open, High, Low, Close aur Wicks)',
      'A candlestick condenses a timeframe’s Open, High, Low, and Close (OHLC) into a body and two wicks. Green means Close > Open; Red means Close < Open.',
      'Ek candlestick ek timeframe ke Open, High, Low, aur Close (OHLC) ko dikhati hai. Green ka matlab Close > Open; Red ka matlab Close < Open.',
      'The body shows who won control by the close, while long wicks reveal aggressive price rejection by the opposite side.',
      'Body dikhati hai ki close par kaun jeeta, jabki lambi wicks dikhati hain ki opposite side ne price ko reject kiya.',
      'Wait for the candle to close before judging its body/wick. Enter on confirmation; place SL beyond the rejection wick extreme.',
      'Body aur wick judge karne se pehle candle close hone ka wait karein. Confirmation par entry lein aur SL wick ke bahar lagayein.',
      'Reading unfinished mid-candle wicks on 1m/5m charts before the candle closes.',
      '1m/5m chart par candle close hone se pehle hi adhoori wick dekh kar trade lena.'],

    [3, 1, true, 'Market Structure: Higher Highs, Higher Lows & Trend Identification', 'Market Structure: Higher Highs, Higher Lows aur Trend Pehchanna',
      'Markets move in waves. Uptrends print Higher Highs (HH) and Higher Lows (HL); Downtrends print Lower Highs (LH) and Lower Lows (LL).',
      'Market waves mein chalta hai. Uptrend mein Higher Highs (HH) aur Higher Lows (HL) bante hain; Downtrend mein Lower Highs (LH) aur Lower Lows (LL).',
      'Buyers step in earlier on every dip during an uptrend (creating HL), while sellers defend every bounce in a downtrend (creating LH).',
      'Uptrend mein buyers har dip par jaldi kharidte hain (HL), aur downtrend mein sellers har bounce par bechte hain (LH).',
      'Look for BUY setups at Higher Lows in an uptrend and SELL setups at Lower Highs in a downtrend. Place SL below the prior HL (for buys) or above LH (for sells).',
      'Uptrend mein Higher Low par BUY aur Downtrend mein Lower High par SELL setups dekhein. SL pichle HL ke neeche ya LH ke upar rakhein.',
      'Fails in sideways range-bound markets where HH/HL and LH/LL overlap without directional momentum.',
      'Sideways range-bound market mein fail hota hai jahan clear trend nahi hota.'],

    [4, 1, true, 'Support, Resistance & Institutional Demand/Supply Zones', 'Support, Resistance aur Institutional Demand/Supply Zones',
      'Support is a demand zone where buyers halt declines; Resistance is a supply zone where sellers halt rallies. Old resistance often flips into new support.',
      'Support ek demand zone hai jahan buyers giravat rokte hain; Resistance ek supply zone hai jahan sellers rally rokte hain. Purana resistance naya support ban sakta hai.',
      'Institutional orders cluster across price bands rather than exact single-rupee lines, causing repeated bounces or rejections.',
      'Institutional orders ek single line ki bajaye ek price zone mein hote hain, jisse baar-baar bounce ya rejection aata hai.',
      'Enter near zone edges after a rejection/confirmation candle closes. Place SL safely outside the zone.',
      'Zone ke edge par confirmation candle close hone ke baad entry lein. SL zone ke bahar rakhein.',
      'After 3–4+ touches, a zone weakens and breaks; avoid blindly fading a strong volume breakout.',
      '3–4 baar test hone ke baad zone kamzor ho jaata hai; strong volume breakout par ulta trade na karein.'],

    [5, 1, true, 'Risk Management: The 2% Rule, Risk-to-Reward (1:2) & Position Sizing', 'Risk Management: 2% Rule, 1:2 Risk-to-Reward aur Position Sizing',
      'Even great setups fail 35–45% of the time. Never risk more than 1%–2% of capital per trade and target at least 1:2 Risk-to-Reward.',
      'Achhe setups bhi 35–45% baar fail hote hain. Ek trade mein apni capital ka 1%–2% se zyada risk na lein aur kam se kam 1:2 R:R rakhein.',
      'Fixed fractional sizing removes panic and prevents a normal 4-loss streak from wiping out your account.',
      'Fixed risk sizing se dar nahi lagta aur lagatar 4 losses ke baad bhi aapka account safe rehta hai.',
      'Formula: Safe Qty = Max Risk (₹) ÷ SL Points. Set SL before clicking BUY/SELL and never widen it.',
      'Formula: Safe Qty = Max Risk (₹) ÷ SL Points. Trade se pehle SL fix karein aur use kabhi aage na badhayein.',
      'Fails if you over-leverage, skip Stop-Loss, or average down on losing positions.',
      'Over-leverage karne, SL na lagane, ya loss mein average karne par yeh rule fail ho jaata hai.'],

    [6, 2, false, 'Doji Candlestick: Indecision, Standard vs. Long-Legged Doji & Market Psychology', 'Doji Candlestick: Indecision, Standard vs. Long-Legged Doji aur Psychology',
      'A Doji forms when Open and Close are nearly identical, signaling equilibrium between buyers and sellers. Long-Legged Dojis show extreme two-way volatility.',
      'Doji tab banti hai jab Open aur Close lagbhag barabar hon. Yeh buyers aur sellers ke beech barabari dikhati hai.',
      'Neither bulls nor bears could hold control by the close—warning that the prior trend may be losing steam.',
      'Close tak na buyers jeete na sellers—yeh signal deta hai ki pichla trend thak raha hai.',
      'Never trade a Doji alone. Wait for the next candle to break and close above Doji High (BUY) or below Doji Low (SELL); place SL at the opposite extreme.',
      'Akeli Doji par trade na karein. Agli candle ke Doji High ke upar ya Low ke neeche close hone ka wait karein; SL ulte sire par rakhein.',
      'Appears frequently in low-volume sideways chop where indecision simply continues.',
      'Low-volume sideways market mein Doji baar-baar banti hai aur wahan koi reversal nahi aata.'],

    [7, 2, false, 'Dragonfly Doji & Gravestone Doji: Rejections at Extremes', 'Dragonfly Doji aur Gravestone Doji: Extremes Par Rejection',
      'Dragonfly Doji has Open/High/Close at the top with a long lower wick (bullish rejection). Gravestone Doji has Open/Low/Close at the bottom with a long upper wick (bearish rejection).',
      'Dragonfly Doji mein lambi lower wick aur top par close hota hai (bullish). Gravestone Doji mein lambi upper wick aur bottom par close hota hai (bearish).',
      'In Dragonfly, sellers drove price down all session before buyers erased 100% of losses; Gravestone shows buyers failed to hold higher prices.',
      'Dragonfly mein buyers ne poori giravat wapas khinch li; Gravestone mein buyers upar price nahi tik paye.',
      'Trade Dragonfly at Support after a green confirmation candle (SL below wick low). Trade Gravestone at Resistance after a red confirmation candle (SL above wick high).',
      'Support par Dragonfly + green confirmation par BUY (SL wick ke neeche). Resistance par Gravestone + red confirmation par SELL (SL wick ke upar).',
      'Fails when formed in the middle of a range with no prior trend or key S/R level.',
      'Agar yeh pattern bina kisi Support/Resistance ke beech mein bane toh fail ho jaata hai.'],

    [8, 2, false, 'Hammer Candlestick: Bullish Reversal at Downtrend Bottom (Why Long Lower Wick Matters)', 'Hammer Candlestick: Downtrend Bottom Par Bullish Reversal',
      'A Hammer has a small body at the top and a lower wick at least 2x the body length, appearing after a downtrend at Support.',
      'Hammer mein upar chhoti body aur neeche kam se kam 2x lambi wick hoti hai, jo downtrend ke baad Support par banti hai.',
      'Sellers pushed price sharply lower, but institutional buyers absorbed supply and drove price back near the high.',
      'Sellers price ko neeche le gaye, lekin strong buyers ne support par saara maal kharid kar price upar close kar diya.',
      'Wait for the next green candle to close above the Hammer’s high. Enter BUY; place SL below the Hammer’s lower wick.',
      'Agli green candle ke Hammer ke high ke upar close hone par BUY karein; SL Hammer ki lower wick ke neeche lagayein.',
      'Fails in strong panic crashes or when no volume/support backs the bounce.',
      'Tez crash ya bina support/volume ke banne par Hammer fail ho jaata hai.'],

    [9, 2, false, 'Inverted Hammer (Ulta Hammer): Potential Bullish Reversal at Bottom & Why Confirmation Candle is Mandatory', 'Inverted Hammer (Ulta Hammer): Bottom Par Reversal aur Confirmation Kyun Zaroori Hai',
      'An Inverted Hammer has a small body at the bottom and a long upper wick (2x+ body) after a downtrend. Unlike Shooting Star, it appears at Support.',
      'Inverted Hammer mein neeche chhoti body aur upar lambi wick hoti hai, jo downtrend ke baad Support par banti hai.',
      'Buyers tested higher prices during the candle; although sellers pulled it back, the upside probe warns bears are losing control. Confirmation is mandatory.',
      'Buyers ne upar jaane ki koshish ki; bhale hi close neeche hua, par agla green close confirm karta hai ki buyers haavi ho rahe hain.',
      'NEVER buy on the Inverted Hammer alone. Wait for a strong green confirmation candle closing above the Inverted Hammer’s body/high; SL below its low.',
      'Sirf Inverted Hammer dekh kar BUY na karein. Agli strong green candle ke upar close hone ka wait karein; SL low ke neeche lagayein.',
      'Fails ~60% of the time if traded without a green confirmation candle or in a strong downtrend.',
      'Bina green confirmation candle ke trade karne par yeh aksar fail ho jaata hai.'],

    [10, 2, false, 'Hanging Man: Bearish Warning Signal at Uptrend Top', 'Hanging Man: Uptrend Top Par Bearish Warning',
      'Visually identical to a Hammer, a Hanging Man appears at the TOP of an uptrend near Resistance, warning of hidden selling pressure.',
      'Dekhne mein Hammer jaisa par yeh Uptrend ke TOP par Resistance ke paas banta hai aur giravat ki warning deta hai.',
      'Even though price closed near the high, the deep intraday sell-off proves bears are testing the market at elevated prices.',
      'Bhale hi close upar hua, par din ke dauran aayi badi giravat dikhati hai ki sellers active ho rahe hain.',
      'Wait for a red confirmation candle closing below the Hanging Man’s body/low before entering SELL; SL above the Hanging Man’s high.',
      'Agli red candle ke Hanging Man ke low ke neeche close hone par hi SELL karein; SL high ke upar lagayein.',
      'Fails in strong parabolic uptrends if the next candle breaks above the Hanging Man high.',
      'Strong uptrend mein agar agli candle high tod de toh Hanging Man invalid ho jaata hai.'],

    [11, 2, false, 'Shooting Star: Bearish Rejection at Resistance & Uptrend Top', 'Shooting Star: Resistance aur Uptrend Top Par Bearish Rejection',
      'A Shooting Star has a small body at the bottom and a long upper wick (2x+ body) at Resistance after an uptrend.',
      'Shooting Star mein neeche chhoti body aur upar 2x+ lambi wick hoti hai, jo uptrend ke baad Resistance par banti hai.',
      'Buyers tried to break higher, but heavy institutional supply slammed price back down near the low.',
      'Buyers ne upar breakout ki koshish ki, par sellers ne zor se price ko neeche dhakel kar reject kar diya.',
      'Enter SELL after a red confirmation candle closes below the Shooting Star low; place SL above the upper wick high.',
      'Red confirmation candle ke Shooting Star ke low ke neeche close hone par SELL karein; SL upper wick ke upar rakhein.',
      'Fails when formed in low-volume mid-range chop or without resistance confluence.',
      'Bina resistance ya low volume mein banne par yeh fail ho sakta hai.'],

    [12, 2, false, 'Bullish & Bearish Marubozu: Full-Body Momentum & Institutional Conviction', 'Bullish aur Bearish Marubozu: Full-Body Momentum',
      'A Marubozu has a large full body with virtually no upper or lower wicks, showing one-sided institutional control from open to close.',
      'Marubozu mein badi body aur na ke barabar wicks hoti hain—yeh shuru se ant tak ek-tarfa control dikhati hai.',
      'Bullish Marubozu: buyers dominated every minute. Bearish Marubozu: sellers dominated every minute.',
      'Bullish Marubozu mein poora din buyers haavi rahe; Bearish mein poora din sellers haavi rahe.',
      'Do not chase far away from S/R. Wait for a shallow 30–50% pullback into the Marubozu body to enter with SL below/above the Marubozu extreme.',
      'Bahut door chase na karein. Marubozu body ke 30–50% pullback par entry lein aur SL extreme par lagayein.',
      'An exhausted Marubozu appearing after a huge extended run can mark a climax top/bottom.',
      'Bahut lambi rally ke bilkul end par bani Marubozu climax exhaustion ho sakti hai.'],

    [13, 2, false, 'Spinning Tops: Low-Conviction Battles & Consolidation Zones', 'Spinning Tops: Low-Conviction aur Consolidation',
      'Spinning Tops have a small body centered between nearly equal upper and lower wicks, showing temporary balance and pause.',
      'Spinning Top mein chhoti body aur dono taraf barabar wicks hoti hain, jo market mein pause dikhati hai.',
      'Both buyers and sellers pushed price around, but neither side gained meaningful ground.',
      'Buyers aur sellers dono ne zor lagaya par koi clear winner nahi nikla.',
      'Treat Spinning Tops as a "Wait & Watch" signal. Trade only when price breaks out of the consolidation range with volume.',
      'Ise Wait & Watch signal maanein. Jab price consolidation range ko volume ke saath tode tabhi trade karein.',
      'Trading every Spinning Top as a reversal causes overtrading and whipsaws.',
      'Har Spinning Top ko reversal maan kar trade karne se baar-baar SL hit hota hai.'],

    [14, 2, false, 'Candlestick Context Rule: Why Location (Support/Resistance) Matters More Than Pattern Name', 'Candlestick Context Rule: Pattern Se Zyada Location Zaroori Hai',
      'A textbook Hammer in the middle of nowhere has ~50% odds. The exact same Hammer at Major Support + 20 EMA + High Volume has institutional backing.',
      'Beech chart mein bane Hammer ki probability ~50% hoti hai. Wahi Hammer Major Support + 20 EMA + Volume par high-probability ban jaata hai.',
      'Context (trend + key level + volume) tells you WHY institutions are acting; the candle only times the entry.',
      'Context batata hai ki institutions kahan active hain; candle sirf entry ka sahi samay batati hai.',
      'Checklist before every trade: 1) Trend? 2) At Key S/R Zone? 3) Trigger Candle Closed? 4) 1:2 R:R Possible?',
      'Trade se pehle 4 checks: 1) Trend? 2) Key S/R Zone? 3) Candle Close? 4) 1:2 R:R possible?',
      'Ignoring context and memorizing 40 pattern names leads to random entries.',
      'Context ignore karke sirf pattern ke naam ratne se consistent profit nahi banta.'],

    [15, 3, false, 'Bullish & Bearish Engulfing Patterns', 'Bullish aur Bearish Engulfing Patterns',
      'A 2-candle reversal where the second candle’s body completely engulfs the prior candle’s body at a key Support or Resistance zone.',
      '2-candle reversal jismein doosri candle ki body pehli candle ki poori body ko dhak (engulf) leti hai.',
      'Bullish Engulfing shows buyers completely overwhelmed prior selling pressure in a single session.',
      'Bullish Engulfing dikhati hai ki buyers ne pichli selling ko poori tarah khatam kar diya.',
      'Enter on the close of the engulfing candle (or slight retest) at S/R; place SL beyond the engulfing candle’s extreme.',
      'S/R par engulfing candle close par entry lein; SL engulfing candle ke extreme ke bahar lagayein.',
      'Fails if the engulfing candle is abnormally huge (poor R:R) or forms mid-range.',
      'Agar engulfing candle bahut zyada badi ho (bada SL) ya mid-range mein ho toh avoid karein.'],

    [16, 3, false, 'Morning Star & Evening Star (3-Candle Reversals)', 'Morning Star aur Evening Star (3-Candle Reversals)',
      'Morning Star (bottom) and Evening Star (top) are 3-candle reversals: strong trend candle → small indecision star → strong opposite candle closing deep into Candle 1.',
      '3-candle reversal: pehli strong candle → beech mein chhoti star candle → teesri strong opposite candle.',
      'Shows a clean three-step shift: momentum → pause/exhaustion → aggressive takeover by the opposite side.',
      'Yeh 3 steps mein power shift dikhata hai: momentum → pause → opposite side ka control.',
      'Enter after Candle 3 closes (at least 50% into Candle 1’s body). Place SL below the Star’s low (Morning) or above its high (Evening).',
      'Candle 3 ke close hone par entry lein. SL Star candle ke low/high ke bahar rakhein.',
      'Fails if Candle 3 has weak volume and fails to close past Candle 1’s midpoint.',
      'Agar Candle 3 mein volume kam ho aur woh Candle 1 ke 50% ke paar close na kare toh fail ho sakta hai.'],

    [17, 3, false, 'Bullish & Bearish Harami (Inside Bar Psychology)', 'Bullish aur Bearish Harami (Inside Bar Psychology)',
      'A 2-candle pattern where Candle 2’s entire body fits inside Candle 1’s large body, signaling contraction and potential reversal or breakout.',
      '2-candle pattern jismein Candle 2 ki body poori tarah Candle 1 ki body ke andar banti hai.',
      'Volatility contracted sharply after a big move; traders are coiling before the next directional expansion.',
      'Bade move ke baad market tight range mein aa gaya hai aur agle breakout ki taiyari kar raha hai.',
      'Wait for a 3rd candle to break and close outside Candle 1 (mother bar) or Candle 2 with volume; SL on the opposite side.',
      'Teesri candle ke range se bahar volume ke saath close hone ka wait karein; SL opposite side rakhein.',
      'Trading inside bars in the middle of a choppy day leads to false breaks.',
      'Choppy market mein inside bar par dono taraf fake breaks ho sakte hain.'],

    [18, 3, false, 'Piercing Line & Dark Cloud Cover', 'Piercing Line aur Dark Cloud Cover',
      'Piercing Line (bullish at support) opens lower and closes above 50% of the prior red candle. Dark Cloud Cover (bearish at resistance) opens higher and closes below 50% of the prior green candle.',
      'Piercing Line mein green candle red candle ke 50% se upar close hoti hai; Dark Cloud mein red candle green ke 50% se neeche close hoti hai.',
      'Crossing the 50% midpoint proves the counter-trend side has seized meaningful intraday control.',
      '50% midpoint ke paar close hona dikhata hai ki opposite side ne control le liya hai.',
      'Confirm with next candle follow-through; SL below Piercing Line low or above Dark Cloud high.',
      'Agli candle ke follow-through par entry lein; SL pattern extreme ke bahar lagayein.',
      'Weak if Candle 2 fails to cross the 50% midpoint of Candle 1.',
      'Agar Candle 2, Candle 1 ke 50% level ko cross na kare toh setup kamzor hota hai.'],

    [19, 3, false, 'Tweezer Tops & Tweezer Bottoms', 'Tweezer Tops aur Tweezer Bottoms',
      'Two consecutive candles with matching highs (Tweezer Top at Resistance) or matching lows (Tweezer Bottom at Support).',
      'Lagatar 2 candles jinke Highs barabar hon (Tweezer Top) ya Lows barabar hon (Tweezer Bottom).',
      'Double rejection at the exact same price proves a firm institutional wall defending that level.',
      'Ek hi price par lagatar do baar rejection dikhata hai ki wahan strong buyers ya sellers baithe hain.',
      'Enter on the close of Candle 2 (or break of its opposite end) with SL just beyond the matching highs/lows.',
      'Candle 2 close hone par entry lein aur SL matching highs/lows ke thoda bahar lagayein.',
      'Fails if the level is broken on heavy volume shortly after.',
      'Agar heavy volume se matching level toot jaye toh turant exit karein.'],

    [20, 3, false, 'Three White Soldiers & Three Black Crows', 'Three White Soldiers aur Three Black Crows',
      'Three consecutive strong-bodied green (Soldiers) or red (Crows) candles closing near their highs/lows, signaling sustained trend ignition.',
      'Lagatar 3 strong green (Soldiers) ya red (Crows) candles jo apne high/low ke paas close hoti hain.',
      'Demonstrates steady, institutional accumulation or distribution across three full sessions without panic wicks.',
      'Teeno sessions mein lagatar institutional buying ya selling pressure dikhta hai.',
      'Do not buy blindly after 3 huge candles—wait for a minor pullback toward Candle 2/3 midpoint for better R:R.',
      '3 badi candles ke baad turant chase na karein—chhote pullback par entry lein taaki SL chhota rahe.',
      'Fails if the 3rd candle is an over-extended climax into major Resistance/Support.',
      'Agar 3rd candle seedha major Resistance/Support se takraye toh reversal aa sakta hai.'],

    [21, 4, false, 'Double Top (M-Pattern) & Double Bottom (W-Pattern)', 'Double Top (M-Pattern) aur Double Bottom (W-Pattern)',
      'Double Top (M) forms two peaks at Resistance before breaking the neckline down. Double Bottom (W) forms two troughs at Support before breaking the neckline up.',
      'Double Top (M) Resistance par 2 peaks bana kar neckline neeche todta hai. Double Bottom (W) Support par 2 bottoms bana kar neckline upar todta hai.',
      'Shows the market tested a key level twice and failed to break through, shifting control to the opposite side.',
      'Market ne ek level ko 2 baar test kiya aur fail hua, jisse trend palat gaya.',
      'Enter on neckline break + retest with volume. Target = Height from Peak/Trough to Neckline; SL above/below the retest swing.',
      'Neckline break + volume retest par entry lein. Target = Neckline se Peak/Bottom ki height.',
      'Entering before the neckline actually breaks and closes.',
      'Neckline tootne se pehle hi M ya W maan kar entry lena sabse badi galti hai.'],

    [22, 4, false, 'Head & Shoulders & Inverse Head & Shoulders', 'Head & Shoulders aur Inverse Head & Shoulders',
      'A 3-peak reversal (Left Shoulder, higher Head, lower Right Shoulder) breaking a neckline—or Inverse H&S at bottoms.',
      '3-peak reversal (Left Shoulder, bada Head, chhota Right Shoulder) jo neckline break par confirm hota hai.',
      'The Right Shoulder failing to reach the Head’s height proves trend momentum has officially weakened.',
      'Right Shoulder ka Head tak na pahunch paana dikhata hai ki pichla trend kamzor ho chuka hai.',
      'Enter on neckline breakdown/breakout close (or neckline retest). SL above Right Shoulder (bearish) or below Right Shoulder (bullish).',
      'Neckline break close ya retest par entry lein. SL Right Shoulder ke upar/neeche rakhein.',
      'Fails if volume does not expand on the neckline break.',
      'Agar neckline break par volume na badhe toh pattern fail ho sakta hai.'],

    [23, 4, false, 'Ascending, Descending & Symmetrical Triangles', 'Ascending, Descending aur Symmetrical Triangles',
      'Triangles show price coiling between converging trendlines: Ascending (flat top, rising lows), Descending (flat bottom, falling highs), Symmetrical (both converging).',
      'Triangles mein price sikudta hai: Ascending (bullish bias), Descending (bearish bias), Symmetrical (jis taraf breakout ho).',
      'Volatility compression builds stored energy; whichever side wins the breakout triggers stop-orders and fast expansion.',
      'Price compression ke baad jis taraf breakout hota hai, udhar tezi se move aata hai.',
      'Wait for a full candle close outside the triangle with 1.5x+ volume; SL inside the triangle’s last swing.',
      'Triangle ke bahar 1.5x+ volume ke saath candle close hone par entry lein; SL andar wale swing par.',
      'Entering inside the apex before breakout direction is confirmed.',
      'Breakout se pehle hi triangle ke andar tukka maarna aksar loss deta hai.'],

    [24, 4, false, 'Bullish & Bearish Flags & Pennants', 'Bullish aur Bearish Flags aur Pennants',
      'A sharp impulsive Flagpole move followed by a tight, counter-trend consolidation Flag on shrinking volume before continuing in the original direction.',
      'Tez Flagpole move ke baad kam volume par chhota consolidation Flag banta hai, phir wahi trend continue hota hai.',
      'Early buyers take partial profits calmly without heavy selling, allowing trend-followers to reload.',
      'Purane buyers halka profit book karte hain aur naye buyers agle leg ke liye entry lete hain.',
      'Enter when price breaks out of the flag channel with volume; SL below the flag low (bullish) or above flag high (bearish).',
      'Flag channel ke bahar volume breakout par entry lein; SL flag ke neeche/upar lagayein.',
      'Fails if the "flag" retraces more than 50% of the flagpole on rising volume.',
      'Agar pullback flagpole ke 50% se zyada gehra ho aur volume badhe toh flag fail ho jaata hai.'],

    [25, 4, false, 'Fake Breakouts (Bull/Bear Traps): How Retail Traders Get Trapped & How to Wait for Retests', 'Fake Breakouts (Bull/Bear Traps): Retail Trap Se Kaise Bachein',
      'Breakouts without volume often wick above Resistance, trigger retail buy-stops, and slam back into the range—trapping breakout buyers.',
      'Bina volume wale breakouts Resistance ke upar wick bana kar buyers ko fasaate hain aur wapas range mein gir jaate hain.',
      'Smart money uses retail breakout orders as exit liquidity to fill large opposite positions.',
      'Bade players retail ke breakout orders ka istemal apni opposite position bharne ke liye karte hain.',
      'Wait for: 1) Full candle close outside zone, 2) Volume spike, or 3) Pullback retest holding the broken level.',
      'Wait karein: 1) Zone ke bahar full close, 2) Volume spike, ya 3) Broken level par retest bounce.',
      'Chasing mid-candle spikes at 9:15 AM or during news whipsaws.',
      'Mid-candle spike ya news volatility mein bina close dekhe chase karna.'],

    [26, 5, false, 'Volume Analysis: Confirming Real Moves vs. Weak Moves', 'Volume Analysis: Asli Move aur Kamzor Move Ki Pehchan',
      'Volume is the fuel behind price. Rising price + rising volume = strong institutional participation; rising price + falling volume = weak rally.',
      'Volume price ka fuel hai. Price upar + Volume upar = strong move; Price upar + Volume kam = kamzor move.',
      'High volume proves large players are committing capital, not just retail noise.',
      'High volume dikhata hai ki bade players paisa laga rahe hain.',
      'Demand >= 1.5x–2x average volume on breakouts, and look for low-volume pullbacks before trend continuation.',
      'Breakout par kam se kam 1.5x–2x volume dekhein, aur pullback par kam volume dekhein.',
      'Volume spikes at the end of a huge trend can signal exhaustion/climax rather than continuation.',
      'Lambi rally ke end par aaya huge volume spike exhaustion (trend khatam) bhi ho sakta hai.'],

    [27, 5, false, 'Moving Averages (20 EMA, 50 EMA & 200 EMA Dynamic Support/Resistance)', 'Moving Averages (20 EMA, 50 EMA aur 200 EMA Dynamic Support/Resistance)',
      'EMAs act as moving support/resistance: 20 EMA tracks short-term momentum, 50 EMA tracks swing trends, and 200 EMA defines the major long-term trend.',
      'EMAs chalti hui support/resistance hain: 20 EMA short-term, 50 EMA swing, aur 200 EMA long-term trend batati hai.',
      'Institutional algorithms frequently buy pullbacks to the rising 20 EMA or 50 EMA in healthy trends.',
      'Healthy trend mein institutions aksar 20 EMA ya 50 EMA pullback par buy karte hain.',
      'Enter on bullish trigger candles bouncing off the 20 EMA (uptrend); place SL below the EMA + swing low.',
      'Uptrend mein 20 EMA par bounce candle dekh kar BUY karein; SL EMA aur swing low ke neeche rakhein.',
      'EMAs fail completely in flat, sideways markets where price whipsaws back and forth across the line.',
      'Sideways market mein price baar-baar EMA ko upar-neeche kaat-ti hai aur whipsaws deti hai.'],

    [28, 5, false, 'RSI (Relative Strength Index) & Bullish/Bearish Divergence', 'RSI aur Bullish/Bearish Divergence',
      'RSI (14) measures momentum (0–100). Bullish Divergence occurs when Price makes a Lower Low while RSI makes a Higher Low at Support.',
      'RSI (14) momentum naapta hai. Jab Support par Price Lower Low banaye par RSI Higher Low banaye toh woh Bullish Divergence hota hai.',
      'Divergence reveals that underlying momentum is slowing down before price visibly reverses.',
      'Divergence dikhata hai ki price palatne se pehle hi andar ka momentum kamzor ho raha hai.',
      'Never trade RSI 70/30 blindly. Trade Divergence only at major S/R zones + confirmation candle; SL beyond the swing extreme.',
      'Sirf RSI 70/30 dekh kar trade na karein. Major S/R par Divergence + candle confirmation par entry lein.',
      'In strong trends, RSI can stay "overbought" (>70) for weeks while price keeps climbing.',
      'Strong trend mein RSI hafton tak 70+ reh sakta hai aur price aur upar jaata rehta hai.'],

    [29, 5, false, 'Multi-Timeframe Analysis (Top-Down Approach: Daily -> 1H -> 15m)', 'Multi-Timeframe Analysis (Daily -> 1H -> 15m)',
      'Top-Down Analysis aligns three timeframes: Daily (1D) for primary trend, 1-Hour (1H) for key S/R zones, and 15-Minute (15m) for low-risk entry timing.',
      'Top-Down mein 1D par main trend, 1H par key S/R zones, aur 15m par low-risk entry dekhi jaati hai.',
      'Trading in the direction of higher-timeframe flow puts institutional momentum behind your small-timeframe Stop-Loss.',
      'Bade timeframe ke trend ke saath chhote timeframe par entry lene se SL chhota aur target bada milta hai.',
      'Only take 15m BUY setups when 1D is bullish and price is bouncing off a 1H Support zone.',
      '15m par BUY tabhi lein jab 1D bullish ho aur price 1H ke Support zone se bounce kar raha ho.',
      'Zooming into 1m/5m charts and fighting the 1D/1H trend.',
      '1m/5m chart dekh kar 1D/1H ke main trend ke khilaf trade lena.'],

    [30, 5, false, 'Trading Psychology, FOMO, Revenge Trading & Maintaining a 30-Trade Journal', 'Trading Psychology, FOMO, Revenge Trading aur 30-Trade Journal',
      'Strategy is 20% of trading; 80% is discipline. Avoid FOMO, cap daily losses (e.g., max 2 losses/day), and complete 30 journaled virtual trades before risking real money.',
      'Strategy sirf 20% hai; 80% discipline hai. FOMO aur revenge trading se bachein, roz max 2 losses ki limit rakhein, aur real paisa lagane se pehle 30 virtual trades journal karein.',
      'Fear causes early exits on winners; greed and revenge trading cause oversized bets after losses.',
      'Dar se profit jaldi book hota hai aur lalach/revenge se loss ke baad badi galtiyan hoti hain.',
      'Log Logic Used, Entry/Exit, SL, R:R, and emotions for 30 consecutive virtual trades. Only go live after achieving profitability + 90%+ on all 4 tests.',
      'Lagatar 30 virtual trades mein Logic, SL, R:R, aur emotions note karein. Profitable hone aur 4 tests 90%+ pass karne ke baad hi real market sochein.',
      'Skipping journaling, moving Stop-Loss, or doubling lot size after a loss.',
      'Journal na likhna, SL hatana, ya loss ke baad double quantity se revenge trade lena.'],
  ];

  const CHAPTERS = RAW_CHAPTERS.map((c) => ({
    id: c[0],
    moduleId: c[1],
    isFree: c[2],
    svgDiagram: SVGS[c[0]] || '',
    en: {
      title: c[3],
      module: MODULES[c[1] - 1].en,
      summary: c[5],
      psychology: c[7],
      tradeSetup: c[9],
      whenItFails: c[11],
    },
    hi: {
      title: c[4],
      module: MODULES[c[1] - 1].hi,
      summary: c[6],
      psychology: c[8],
      tradeSetup: c[10],
      whenItFails: c[12],
    },
  }));

  global.TradeSikhoChaptersData = {
    MODULES,
    CHAPTERS,
  };
})(window);
