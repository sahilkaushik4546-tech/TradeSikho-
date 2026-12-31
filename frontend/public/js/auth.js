/**
 * TradeSikho Shared Auth & Pro Upgrade Module
 * Handles:
 * - Token & User storage in localStorage
 * - Authorization: Bearer <token> header helper
 * - Navbar auth UI (Login / Sign Up vs Name + PRO / Upgrade ₹149 + Logout)
 * - Unlock TradeSikho Pro — ₹149 (One-Time) modal & POST /api/pro/upgrade
 */

(function (window) {
  'use strict';

  const API_BASE = API_BASE_URL;
  const TOKEN_KEY = 'tradesikho_token';
  const USER_KEY = 'tradesikho_user';
  const LANG_KEY = 'tradesikho_lang';

  function getLanguage() {
    return localStorage.getItem(LANG_KEY) === 'hinglish' ? 'hinglish' : 'en';
  }

  function setLanguage(lang) {
    const normalized = lang === 'hinglish' ? 'hinglish' : 'en';
    localStorage.setItem(LANG_KEY, normalized);
    renderLanguageToggle();
    window.dispatchEvent(new CustomEvent('tradesikho:lang-changed', { detail: { lang: normalized } }));
  }

  function renderLanguageToggle() {
    const authContainer = document.getElementById('nav-auth-container');
    if (!authContainer) return;

    let langWrapper = document.getElementById('nav-lang-toggle');
    if (!langWrapper) {
      langWrapper = document.createElement('div');
      langWrapper.id = 'nav-lang-toggle';
      langWrapper.className = 'inline-flex items-center rounded-xl bg-slate-900 border border-slate-800 p-0.5 mr-2 shrink-0';
      authContainer.parentNode.insertBefore(langWrapper, authContainer);
    }

    const lang = getLanguage();
    langWrapper.innerHTML = `
      <button
        type="button"
        data-lang="en"
        class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
          lang === 'en' ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
        }"
      >
        English
      </button>
      <button
        type="button"
        data-lang="hinglish"
        class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
          lang === 'hinglish' ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
        }"
      >
        Hinglish
      </button>
    `;

    langWrapper.querySelectorAll('button[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLanguage(btn.getAttribute('data-lang'));
      });
    });

    document.querySelectorAll('[data-nav-tutorial]').forEach((link) => {
      link.textContent = lang === 'hinglish' ? 'Full Tutorial (Hindi/Eng)' : 'Full Tutorial';
    });

    document.querySelectorAll('[data-en][data-hi]').forEach((node) => {
      node.textContent = lang === 'hinglish' ? node.getAttribute('data-hi') : node.getAttribute('data-en');
    });
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || '';
  }

  function getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function setAuth(token, user) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    renderNavbarAuth();
  }

  const DISPOSABLE_EMAIL_DOMAINS = new Set([
    'yopmail.com', 'yopmail.fr', 'yopmail.net', 'tempmail.com', 'temp-mail.org', 'temp-mail.io',
    'guerrillamail.com', 'guerrillamail.org', 'guerrillamail.net', 'mailinator.com',
    '10minutemail.com', '10minutemail.net', 'throwawaymail.com', 'trashmail.com', 'fakeinbox.com',
    'getnada.com', 'mohmal.com', 'dispostable.com', 'sharklasers.com', 'maildrop.cc',
    'mintemail.com', 'emailondeck.com', 'tempail.com', 'burnermail.io',
  ]);

  function isDisposableEmail(email) {
    const parts = String(email || '').trim().toLowerCase().split('@');
    if (parts.length !== 2) return false;
    const domain = parts[1];
    return DISPOSABLE_EMAIL_DOMAINS.has(domain) || domain.endsWith('.yopmail.com');
  }

  function clearAuth() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    renderNavbarAuth();
  }

  function handleAuthFailure(response, parsedData = null) {
    if (!response && !parsedData) return false;
    const msg = String(parsedData?.error || parsedData?.message || '').toLowerCase();
    const isUnauthorized =
      (response && response.status === 401) ||
      msg.includes('user not found or session expired') ||
      msg.includes('user not found') ||
      msg.includes('session expired');

    const hasToken = Boolean(localStorage.getItem(TOKEN_KEY) || localStorage.getItem('token'));
    if (isUnauthorized && hasToken) {
      clearAuth();
      if (!window.location.pathname.endsWith('/login.html') && !window.location.pathname.endsWith('/register.html')) {
        window.location.href = '/login.html';
      }
      return true;
    }
    return false;
  }

  async function verifySessionWithServer() {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (handleAuthFailure(res, data)) return;
      if (res.ok && (data.user || data._id || data.email)) {
        const userObj = data.user || data;
        setAuth(token, userObj);
        localStorage.setItem('user', JSON.stringify(userObj));
      }
    } catch (_) {
      // Backend offline — do not clear session
    }
  }

  function isAdminUser() {
    const user = getUser();
    return Boolean(user && String(user.role || '').toLowerCase() === 'admin');
  }

  function isProUser() {
    if (isAdminUser()) return true;
    const user = getUser();
    if (!user) return false;
    return Boolean(user.isPro || user.is_pro || user.plan === 'pro' || Number(user.planTier) >= 1);
  }

  function getPlanTier() {
    if (isAdminUser()) return 3;
    const user = getUser();
    if (!user) return 0;
    if (user.planTier !== undefined && user.planTier !== null) {
      return Number(user.planTier) || 0;
    }
    const planStr = String(user.plan || user.planName || user.subscriptionPlan || '').toLowerCase();
    if (planStr.includes('3') || planStr.includes('master')) return 3;
    if (planStr.includes('2') || planStr.includes('pro')) return 2;
    if (planStr.includes('1') || planStr.includes('starter')) return 1;
    return isProUser() ? 3 : 0;
  }

  function getAuthHeaders(extraHeaders = {}) {
    const token = getToken();
    const headers = { ...extraHeaders };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // =========================================================================
  // NAVBAR AUTH RENDERING
  // =========================================================================
  function renderNavbarAuth() {
    const container = document.getElementById('nav-auth-container');
    if (!container) return;

    const token = getToken();
    const user = getUser();

    if (!token || !user) {
      container.innerHTML = `
        <a
          href="/login.html"
          class="inline-flex items-center justify-center px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/20 transition-all"
        >
          Login / Sign Up
        </a>
      `;
      return;
    }

    const displayName = escapeHtml(user.name || user.email || 'Trader');
    const admin = isAdminUser();
    const pro = isProUser();

    const proOrUpgradeHtml = admin
      ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[11px] font-extrabold tracking-wider uppercase">ADMIN</span>`
      : pro
      ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[11px] font-extrabold tracking-wider uppercase">PRO</span>`
      : `<button
          type="button"
          id="nav-upgrade-pro-btn"
          class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all"
        >
          Upgrade ₹149
        </button>`;

    container.innerHTML = `
      <div class="flex items-center gap-1.5 sm:gap-2">
        <a
          href="/subscription.html"
          class="hidden md:inline-flex px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-amber-300 hover:text-amber-200 transition-colors"
        >
          My Plan / Billing
        </a>
        <a
          href="/profile.html"
          class="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
        >
          Profile
        </a>
        <span class="hidden lg:inline text-xs sm:text-sm font-semibold text-slate-200 max-w-[110px] truncate">${displayName}</span>
        ${proOrUpgradeHtml}
        <button
          type="button"
          id="nav-logout-btn"
          class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition-colors"
        >
          Logout
        </button>
      </div>
    `;

    const upgradeBtn = document.getElementById('nav-upgrade-pro-btn');
    if (upgradeBtn) {
      upgradeBtn.addEventListener('click', () => openProModal());
    }

    const logoutBtn = document.getElementById('nav-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        clearAuth();
        window.dispatchEvent(new CustomEvent('tradesikho:auth-changed'));
      });
    }
  }

  // =========================================================================
  // 3-TIER SUBSCRIPTION MODAL (1M ₹149 / 2M ₹269 / 3M ₹379)
  // =========================================================================
  function ensureProModal() {
    if (document.getElementById('pro-upgrade-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'pro-upgrade-modal';
    modal.className =
      'hidden fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 overflow-y-auto';

    modal.innerHTML = `
      <div class="w-full max-w-4xl rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-7 shadow-2xl shadow-black/70 space-y-5 relative my-auto">
        <button
          type="button"
          id="pro-modal-close-btn"
          aria-label="Close modal"
          class="absolute top-4 right-4 w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-sm font-bold transition-colors"
        >
          ✕
        </button>

        <div class="space-y-1.5 pr-8">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[11px] font-bold uppercase tracking-wider">
            TradeSikho Academy Plans
          </span>
          <h3 class="text-xl sm:text-2xl font-extrabold text-white">Choose Your Learning Plan</h3>
          <p id="pro-modal-reason" class="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Unlock the Full 15-Chapter Trading Academy, Medium &amp; High Difficulty Tests, and Unlimited Chart Practice.
          </p>
        </div>

        <p id="pro-modal-error" class="hidden text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg p-2.5"></p>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <!-- Tier 1: 1 Month Starter (₹149) -->
          <div class="rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-emerald-500/40 p-5 flex flex-col justify-between space-y-4 transition-colors">
            <div class="space-y-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-emerald-400">1 Month Starter</span>
              </div>
              <div class="flex items-baseline gap-1">
                <span class="text-3xl font-extrabold text-white">₹149</span>
                <span class="text-xs text-slate-400">/ 1 month</span>
              </div>
              <ul class="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800/80">
                <li class="flex items-start gap-2"><span class="text-emerald-400 font-bold">✓</span> Full 15-Chapter Tutorial</li>
                <li class="flex items-start gap-2"><span class="text-emerald-400 font-bold">✓</span> Easy Level Tests</li>
                <li class="flex items-start gap-2"><span class="text-emerald-400 font-bold">✓</span> Unlimited Chart Practice</li>
              </ul>
            </div>
            <button
              type="button"
              data-tier="1"
              data-plan="1m"
              data-amount="149"
              class="plan-upgrade-btn w-full py-2.5 rounded-xl bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 disabled:opacity-50 text-white font-bold text-xs sm:text-sm border border-slate-700 transition-all"
            >
              Demo Unlock 1M (₹149)
            </button>
          </div>

          <!-- Tier 2: 2 Months Pro (₹269 — Save ₹29) -->
          <div class="rounded-2xl bg-slate-950/80 border border-cyan-500/40 hover:border-cyan-400 p-5 flex flex-col justify-between space-y-4 transition-colors">
            <div class="space-y-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-cyan-400">2 Months Pro</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">Save ₹29</span>
              </div>
              <div class="flex items-baseline gap-1">
                <span class="text-3xl font-extrabold text-white">₹269</span>
                <span class="text-xs text-slate-400">/ 2 months</span>
              </div>
              <ul class="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800/80">
                <li class="flex items-start gap-2"><span class="text-cyan-400 font-bold">✓</span> Everything in 1 Month</li>
                <li class="flex items-start gap-2"><span class="text-cyan-400 font-bold">✓</span> Medium Level Tests</li>
                <li class="flex items-start gap-2"><span class="text-cyan-400 font-bold">✓</span> Mistake Analytics</li>
              </ul>
            </div>
            <button
              type="button"
              data-tier="2"
              data-plan="2m"
              data-amount="269"
              class="plan-upgrade-btn w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs sm:text-sm shadow-lg shadow-cyan-500/20 transition-all"
            >
              Demo Unlock 2M (₹269)
            </button>
          </div>

          <!-- Tier 3: 3 Months Master (₹379 — Best Value) -->
          <div class="rounded-2xl bg-slate-950 border-2 border-amber-500/60 p-5 flex flex-col justify-between space-y-4 shadow-xl shadow-amber-500/10">
            <div class="space-y-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-amber-400">3 Months Master</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">Best Value</span>
              </div>
              <div class="flex items-baseline gap-1">
                <span class="text-3xl font-extrabold text-white">₹379</span>
                <span class="text-xs text-slate-400">/ 3 months</span>
              </div>
              <ul class="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800/80">
                <li class="flex items-start gap-2"><span class="text-amber-400 font-bold">✓</span> Everything in 2 Months</li>
                <li class="flex items-start gap-2"><span class="text-amber-400 font-bold">✓</span> High Level Tests</li>
                <li class="flex items-start gap-2"><span class="text-amber-400 font-bold">✓</span> Full AI Tutor Priority</li>
              </ul>
            </div>
            <button
              type="button"
              data-tier="3"
              data-plan="3m"
              data-amount="379"
              class="plan-upgrade-btn w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs sm:text-sm shadow-lg shadow-amber-500/25 transition-all"
            >
              Demo Unlock 3M (₹379)
            </button>
          </div>
        </div>

        <div class="flex justify-end pt-1">
          <button
            type="button"
            id="pro-modal-cancel-btn"
            class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
          >
            Maybe Later
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    document.getElementById('pro-modal-close-btn').addEventListener('click', closeProModal);
    document.getElementById('pro-modal-cancel-btn').addEventListener('click', closeProModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProModal();
    });

    modal.querySelectorAll('.plan-upgrade-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tier = Number(btn.getAttribute('data-tier'));
        const plan = btn.getAttribute('data-plan');
        const amount = Number(btn.getAttribute('data-amount'));
        openCheckoutForPlan(tier, plan, amount, btn);
      });
    });
  }

  function ensureCheckoutModal() {
    if (document.getElementById('secure-checkout-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'secure-checkout-modal';
    modal.className =
      'hidden fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-4 overflow-y-auto';

    modal.innerHTML = `
      <div class="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700/90 p-6 shadow-2xl shadow-black/80 space-y-5 relative my-auto">
        <button
          type="button"
          id="checkout-close-btn"
          aria-label="Close checkout"
          class="absolute top-4 right-4 w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-sm font-bold transition-colors"
        >
          ✕
        </button>

        <!-- Header -->
        <div class="space-y-1 pr-8">
          <div class="flex items-center gap-2">
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider">
              🔒 Secure Checkout
            </span>
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              Demo Gateway — Ready for Razorpay
            </span>
          </div>
          <h3 class="text-lg sm:text-xl font-extrabold text-white">TradeSikho Secure Checkout</h3>
        </div>

        <!-- Order Summary -->
        <div class="rounded-xl bg-slate-950 border border-slate-800 p-3.5 flex items-center justify-between gap-3">
          <div>
            <span id="checkout-plan-label" class="text-sm font-bold text-white block">1 Month Starter</span>
            <span id="checkout-order-id" class="text-[11px] text-slate-400 font-mono">Order: —</span>
          </div>
          <span id="checkout-amount-label" class="text-2xl font-extrabold text-emerald-400 tabular-nums">₹149</span>
        </div>

        <!-- Payment Method Selector -->
        <div class="space-y-3">
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-400">Select Payment Method</label>
          <div class="grid grid-cols-3 gap-2">
            <button type="button" data-method="UPI" class="co-method-btn py-2 px-2 rounded-xl text-xs font-bold border bg-emerald-500/15 border-emerald-500 text-emerald-300">UPI</button>
            <button type="button" data-method="Debit Card" class="co-method-btn py-2 px-2 rounded-xl text-xs font-bold border bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700">Debit / Credit</button>
            <button type="button" data-method="NetBanking" class="co-method-btn py-2 px-2 rounded-xl text-xs font-bold border bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700">NetBanking</button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label for="co-bank-select" class="block text-[11px] font-semibold text-slate-400 mb-1">Bank / App</label>
              <select id="co-bank-select" class="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50">
                <option value="Google Pay">Google Pay</option>
                <option value="PhonePe">PhonePe</option>
                <option value="Paytm">Paytm</option>
              </select>
            </div>
            <div>
              <label id="co-detail-label" for="co-detail-input" class="block text-[11px] font-semibold text-slate-400 mb-1">UPI ID</label>
              <input
                id="co-detail-input"
                type="text"
                value="trader@okicici"
                placeholder="name@okicici"
                class="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
          </div>
        </div>

        <!-- Safe Fallback Banner (shown on offline / network disconnection) -->
        <div id="co-network-fallback" class="hidden rounded-xl bg-amber-500/15 border border-amber-500/40 p-3.5 space-y-2.5">
          <p class="text-xs font-extrabold text-amber-300">Connection Lost — Retry / Verify Payment</p>
          <p class="text-xs font-medium text-amber-200 leading-relaxed">
            Internet connection lost! Your money is safe — click Retry / Verify Payment once your Wi-Fi reconnects without paying twice.
          </p>
          <button
            id="co-retry-verify-btn"
            type="button"
            class="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition-all"
          >
            Retry / Verify Payment
          </button>
        </div>

        <p id="co-error" class="hidden text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg p-2.5"></p>

        <!-- Actions -->
        <div class="flex gap-2.5 pt-1">
          <button
            id="co-pay-btn"
            type="button"
            class="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/25 transition-all"
          >
            Pay Securely Now
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const BANK_OPTIONS = {
      UPI: ['Google Pay', 'PhonePe', 'Paytm'],
      'Debit Card': ['HDFC Bank', 'SBI', 'ICICI Bank', 'Axis Bank'],
      NetBanking: ['HDFC Bank', 'SBI', 'ICICI Bank', 'Axis Bank'],
    };

    let selectedMethod = 'UPI';
    const bankSelect = document.getElementById('co-bank-select');
    const detailLabel = document.getElementById('co-detail-label');
    const detailInput = document.getElementById('co-detail-input');

    modal.querySelectorAll('.co-method-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedMethod = btn.getAttribute('data-method');
        modal.querySelectorAll('.co-method-btn').forEach((b) => {
          const active = b === btn;
          b.className = active
            ? 'co-method-btn py-2 px-2 rounded-xl text-xs font-bold border bg-emerald-500/15 border-emerald-500 text-emerald-300'
            : 'co-method-btn py-2 px-2 rounded-xl text-xs font-bold border bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700';
        });

        bankSelect.innerHTML = (BANK_OPTIONS[selectedMethod] || BANK_OPTIONS.UPI)
          .map((b) => `<option value="${b}">${b}</option>`)
          .join('');

        if (selectedMethod === 'UPI') {
          detailLabel.textContent = 'UPI ID';
          detailInput.value = '';
          detailInput.placeholder = 'name@okicici';
        } else if (selectedMethod === 'Debit Card') {
          detailLabel.textContent = 'Card Last 4 Digits';
          detailInput.value = '';
          detailInput.placeholder = 'e.g. 4242';
        } else {
          detailLabel.textContent = 'Customer / Account Ref';
          detailInput.value = '';
          detailInput.placeholder = 'e.g. NB-8841';
        }
      });
    });

    document.getElementById('checkout-close-btn').addEventListener('click', () => {
      modal.classList.add('hidden');
    });

    document.getElementById('co-pay-btn').addEventListener('click', () => processCheckoutPayment(selectedMethod, false));
    document.getElementById('co-retry-verify-btn').addEventListener('click', () => processCheckoutPayment(selectedMethod, true));
  }

  function saveLocalPaymentHistory(entry) {
    try {
      const list = JSON.parse(localStorage.getItem('tradesikho_payment_history') || '[]') || [];
      const filtered = list.filter((item) => item.orderId !== entry.orderId);
      filtered.unshift(entry);
      localStorage.setItem('tradesikho_payment_history', JSON.stringify(filtered.slice(0, 25)));
    } catch (_) {}
  }

  async function openCheckoutForPlan(tier = 1, plan = '1m', amount = 149, clickedBtn = null) {
    const token = getToken();
    if (!token) {
      showToast('Please login first to upgrade your plan.', true);
      setTimeout(() => {
        window.location.href = '/login.html';
      }, 900);
      return;
    }

    const origText = clickedBtn ? clickedBtn.textContent : '';
    if (clickedBtn) {
      clickedBtn.disabled = true;
      clickedBtn.textContent = 'Initiating...';
    }

    // Step A: Initiate order in DB and save pending_payment_txn in localStorage
    let orderId = `ORD-${Date.now()}`;
    try {
      const res = await fetch(`${API_BASE}/api/payments/initiate`, {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ planId: plan, plan, months: tier, amount }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.orderId || data.order_id) {
          orderId = data.orderId || data.order_id;
        }
      }
    } catch (_) {
      // Fallback orderId already generated
    } finally {
      if (clickedBtn) {
        clickedBtn.disabled = false;
        clickedBtn.textContent = origText;
      }
    }

    const pendingTxn = {
      orderId,
      planId: plan,
      plan,
      tier,
      months: tier,
      amount,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem('pending_payment_txn', JSON.stringify(pendingTxn));
    localStorage.setItem('pending_txn', JSON.stringify(pendingTxn));

    closeProModal();
    ensureCheckoutModal();

    const modalEl = document.getElementById('secure-checkout-modal');
    modalEl.dataset.planId = plan;
    modalEl.dataset.tier = String(tier);
    modalEl.dataset.amount = String(amount);

    const planNames = { 1: '1-Month Starter', 2: '2-Months Pro', 3: '3-Months Master' };
    document.getElementById('checkout-plan-label').textContent = planNames[tier] || `${tier}-Month Plan`;
    document.getElementById('checkout-order-id').textContent = `Order: ${orderId}`;
    document.getElementById('checkout-amount-label').textContent = `₹${amount}`;
    document.getElementById('co-detail-input').value = '';
    document.getElementById('co-network-fallback').classList.add('hidden');
    document.getElementById('co-error').classList.add('hidden');
    modalEl.classList.remove('hidden');
  }

  function validatePaymentDetail(paymentMethod, rawDetail) {
    const val = String(rawDetail || '').trim();
    if (!val) return 'Please enter your payment details before continuing.';
    if (paymentMethod === 'UPI') {
      if (!/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(val)) {
        return 'Invalid UPI ID. Please enter a valid UPI ID (e.g. name@okicici).';
      }
    } else if (paymentMethod === 'Debit Card') {
      const digits = val.replace(/\s+/g, '');
      if (!/^(?:\d{4}|\d{16})$/.test(digits) || /^0+$/.test(digits)) {
        return 'Invalid Debit Card number. Enter 4 or 16 valid digits.';
      }
    } else {
      if (!/^[A-Za-z0-9\-]{5,}$/.test(val) || /^(test|invalid|12345|00000)$/i.test(val)) {
        return 'Invalid NetBanking reference. Enter a valid customer/account reference (min 5 characters).';
      }
    }
    return '';
  }

  async function processCheckoutPayment(paymentMethod, isRetry) {
    const payBtn = document.getElementById('co-pay-btn');
    const fallbackEl = document.getElementById('co-network-fallback');
    const errEl = document.getElementById('co-error');
    const providerOrBank = document.getElementById('co-bank-select').value;
    const rawDetail = document.getElementById('co-detail-input').value.trim();

    const validationErr = validatePaymentDetail(paymentMethod, rawDetail);
    if (validationErr) {
      errEl.textContent = validationErr;
      errEl.classList.remove('hidden');
      return;
    }

    const maskedDetail =
      paymentMethod === 'Debit Card'
        ? `•••• ${rawDetail.slice(-4)}`
        : rawDetail.length > 4
        ? `${rawDetail.slice(0, 3)}•••${rawDetail.slice(-4)}`
        : rawDetail;

    let pending = null;
    try {
      pending = JSON.parse(localStorage.getItem('pending_payment_txn') || localStorage.getItem('pending_txn') || 'null');
    } catch (_) {}
    if (!pending) return;

    const modalEl = document.getElementById('secure-checkout-modal');
    const selectedPlanId = modalEl?.dataset?.planId || pending.planId || pending.plan || '1m';
    const selectedTier = Number(modalEl?.dataset?.tier || pending.tier || pending.months || 1);
    const selectedAmount = Number(modalEl?.dataset?.amount || pending.amount || 149);

    errEl.classList.add('hidden');

    // Save pending_payment_txn with latest payment details before network call
    const updatedPending = {
      ...pending,
      planId: selectedPlanId,
      plan: selectedPlanId,
      tier: selectedTier,
      months: selectedTier,
      amount: selectedAmount,
      paymentMethod,
      providerOrBank,
      maskedDetail,
    };
    localStorage.setItem('pending_payment_txn', JSON.stringify(updatedPending));

    // Automatic offline protection
    if (!navigator.onLine) {
      fallbackEl.classList.remove('hidden');
      saveLocalPaymentHistory({
        orderId: pending.orderId,
        plan: selectedPlanId,
        amount: selectedAmount,
        paymentMethod,
        providerOrBank,
        maskedDetail,
        status: 'INITIATED',
        createdAt: new Date().toISOString(),
      });
      return;
    }

    payBtn.disabled = true;
    payBtn.textContent = isRetry ? 'Verifying Payment...' : 'Processing...';

    try {
      const payload = {
        orderId: pending.orderId,
        paymentMethod,
        providerOrBank,
        maskedDetail,
        planId: selectedPlanId,
        plan: selectedPlanId,
        months: selectedTier,
        amount: selectedAmount,
      };

      let res = await fetch(`${API_BASE}/api/payments/complete`, {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });

      if (res.status === 404) {
        res = await fetch(`${API_BASE}/api/payments/verify`, {
          method: 'POST',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(payload),
        });
      }

      if (res.status === 404) {
        res = await fetch(`${API_BASE}/api/pro/upgrade`, {
          method: 'POST',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json().catch(() => ({}));
      if (handleAuthFailure(res, data)) return;
      if (!res.ok || data.verified === false || data.success === false) {
        throw new Error(data.error || data.message || `Payment verification failed (${res.status})`);
      }

      localStorage.removeItem('pending_payment_txn');
      localStorage.removeItem('pending_txn');
      saveLocalPaymentHistory({
        orderId: pending.orderId,
        plan: selectedPlanId,
        amount: selectedAmount,
        paymentMethod,
        providerOrBank,
        maskedDetail,
        status: 'SUCCESS',
        createdAt: new Date().toISOString(),
      });

      const exp = new Date();
      exp.setDate(exp.getDate() + (selectedTier * 30));
      const existingUser = getUser() || {};
      const updatedUser = data.user
        ? { ...existingUser, ...data.user, isPro: true, planTier: selectedTier, plan: selectedPlanId, planExpiry: data.user.planExpiry || data.user.plan_expiry || exp.toISOString() }
        : { ...existingUser, isPro: true, planTier: selectedTier, plan: selectedPlanId, planExpiry: exp.toISOString() };

      setAuth(data.token || getToken(), updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      document.getElementById('secure-checkout-modal').classList.add('hidden');
      showToast('Payment Successful! Plan Activated ✓');
      window.dispatchEvent(new CustomEvent('tradesikho:pro-unlocked', { detail: { user: updatedUser, tier: selectedTier } }));
    } catch (err) {
      if (err.name === 'TypeError' || !navigator.onLine) {
        fallbackEl.classList.remove('hidden');
      } else {
        errEl.textContent = `Payment not verified: ${err.message}`;
        errEl.classList.remove('hidden');
      }
    } finally {
      payBtn.disabled = false;
      payBtn.textContent = 'Pay Securely Now';
    }
  }

  function showToast(message = 'Saved to Database ✓', isError = false) {
    let toast = document.getElementById('tradesikho-db-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'tradesikho-db-toast';
      toast.className = 'fixed bottom-5 right-5 z-[80] px-4 py-2.5 rounded-xl text-xs font-bold shadow-xl transition-all duration-300 pointer-events-none opacity-0 translate-y-2';
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.className = `fixed bottom-5 right-5 z-[80] px-4 py-2.5 rounded-xl text-xs font-bold shadow-xl transition-all duration-300 pointer-events-none ${
      isError
        ? 'bg-rose-500/95 text-white border border-rose-400'
        : 'bg-emerald-500/95 text-slate-950 border border-emerald-400'
    }`;

    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    });

    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
    }, 2800);
  }

  function openProModal(reasonText) {
    if (isAdminUser()) return;
    ensureProModal();
    const modal = document.getElementById('pro-upgrade-modal');
    const reasonEl = document.getElementById('pro-modal-reason');
    const errEl = document.getElementById('pro-modal-error');

    if (reasonText) {
      reasonEl.textContent = reasonText;
    } else {
      reasonEl.textContent =
        'Unlock the Full 15-Chapter Trading Academy, Medium & High Difficulty Tests, and Unlimited Chart Practice.';
    }
    errEl.classList.add('hidden');
    errEl.textContent = '';
    modal.classList.remove('hidden');
  }

  function closeProModal() {
    const modal = document.getElementById('pro-upgrade-modal');
    if (modal) modal.classList.add('hidden');
  }

  async function handleDemoUpgrade(tier = 1, plan = '1m', amount = 149, clickedBtn = null) {
    const errEl = document.getElementById('pro-modal-error');
    const allBtns = document.querySelectorAll('.plan-upgrade-btn');
    const token = getToken();

    if (!token) {
      errEl.textContent = 'Please login first to unlock a plan! Redirecting to login...';
      errEl.classList.remove('hidden');
      setTimeout(() => {
        window.location.href = '/login.html';
      }, 1000);
      return;
    }

    const originalLabel = clickedBtn ? clickedBtn.textContent : '';
    allBtns.forEach((b) => (b.disabled = true));
    if (clickedBtn) clickedBtn.textContent = 'Unlocking...';
    errEl.classList.add('hidden');

    try {
      const res = await fetch(`${API_BASE}/api/pro/upgrade`, {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ plan, months: tier, amount }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || `HTTP ${res.status}`);
      }

      const existingUser = getUser() || {};
      const updatedUser = data.user
        ? { ...existingUser, ...data.user, isPro: true, planTier: tier }
        : { ...existingUser, isPro: true, planTier: tier };
      setAuth(data.token || token, updatedUser);
      closeProModal();
      window.dispatchEvent(new CustomEvent('tradesikho:pro-unlocked', { detail: { user: updatedUser, tier } }));
    } catch (err) {
      errEl.textContent = `Could not unlock plan: ${err.message}`;
      errEl.classList.remove('hidden');
    } finally {
      allBtns.forEach((b) => (b.disabled = false));
      if (clickedBtn) clickedBtn.textContent = originalLabel;
    }
  }

  /**
   * Helper to check 403 FREE_LIMIT_REACHED responses consistently across pages
   */
  function isFreeLimitResponse(res, data) {
    if (!res || res.status !== 403) return false;
    const code = data?.code || data?.errorCode || '';
    const msg = String(data?.error || data?.message || '');
    return code === 'FREE_LIMIT_REACHED' || msg.includes('FREE_LIMIT_REACHED') || res.status === 403;
  }

  // =========================================================================
  // MANDATORY TERMS, RISK & EDUCATIONAL COMPLIANCE MODAL
  // =========================================================================
  const TERMS_ACCEPTED_KEY = 'tradesikho_terms_accepted';

  function ensureTermsModal() {
    if (document.getElementById('terms-compliance-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'terms-compliance-modal';
    modal.className =
      'hidden fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4';

    modal.innerHTML = `
      <div class="w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700/90 p-6 sm:p-7 shadow-2xl shadow-black/80 space-y-5 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          id="terms-close-btn"
          aria-label="Close terms"
          class="hidden absolute top-4 right-4 w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-sm font-bold transition-colors"
        >
          ✕
        </button>

        <div class="space-y-1.5">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[11px] font-bold uppercase tracking-wider">
            Important Compliance Notice
          </span>
          <h2 class="text-lg sm:text-xl font-extrabold text-white leading-snug">
            Welcome to TradeSikho — Terms, Risk &amp; Educational Guidelines
          </h2>
        </div>

        <div class="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-950/80 border border-slate-800 rounded-xl p-4">
          <p>
            <strong class="text-emerald-400">1. 100% Educational &amp; Virtual Practice Platform (No Gambling):</strong>
            TradeSikho is strictly an educational and chart-analysis simulation platform. It does not offer, facilitate, or promote real-money betting, wagering, or gambling of any kind.
          </p>
          <p>
            <strong class="text-cyan-400">2. Not SEBI-Registered Investment Advice:</strong>
            TradeSikho is not a SEBI-registered investment advisor or research analyst. We do not provide buy/sell tips, stock or crypto recommendations, or any guaranteed return promises.
          </p>
          <p>
            <strong class="text-amber-400">3. Sole User Responsibility &amp; Market Risk:</strong>
            Any real-money trading or investment decisions you make in live financial markets after practicing here are solely at your own discretion and risk. TradeSikho assumes no liability for any financial profits or losses.
          </p>
          <p>
            <strong class="text-purple-400">4. Transparent Pricing &amp; RBI-Compliant Payments:</strong>
            The optional ₹149 Pro Learning Plan unlocks educational content and practice tools only. All digital payments are processed securely through RBI-compliant payment gateways.
          </p>
        </div>

        <label class="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500/40 cursor-pointer transition-colors">
          <input
            id="terms-accept-checkbox"
            type="checkbox"
            class="mt-0.5 w-4 h-4 accent-emerald-500 shrink-0"
          />
          <span class="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed">
            I acknowledge that TradeSikho is strictly for educational virtual practice and that any real-market trading I undertake is solely at my own financial risk.
          </span>
        </label>

        <button
          id="terms-accept-btn"
          type="button"
          disabled
          class="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/20 transition-all"
        >
          I Understand &amp; Accept — Enter Platform
        </button>
      </div>
    `;

    document.body.appendChild(modal);

    const checkbox = document.getElementById('terms-accept-checkbox');
    const acceptBtn = document.getElementById('terms-accept-btn');
    const closeBtn = document.getElementById('terms-close-btn');

    checkbox.addEventListener('change', () => {
      acceptBtn.disabled = !checkbox.checked;
    });

    acceptBtn.addEventListener('click', () => {
      if (!checkbox.checked) return;
      localStorage.setItem(TERMS_ACCEPTED_KEY, 'true');
      modal.classList.add('hidden');
      window.dispatchEvent(new CustomEvent('tradesikho:terms-accepted'));
    });

    closeBtn.addEventListener('click', () => {
      if (localStorage.getItem(TERMS_ACCEPTED_KEY) === 'true') {
        modal.classList.add('hidden');
      }
    });
  }

  function openTermsModal(isReviewMode = false) {
    ensureTermsModal();
    const modal = document.getElementById('terms-compliance-modal');
    const checkbox = document.getElementById('terms-accept-checkbox');
    const acceptBtn = document.getElementById('terms-accept-btn');
    const closeBtn = document.getElementById('terms-close-btn');

    const alreadyAccepted = localStorage.getItem(TERMS_ACCEPTED_KEY) === 'true';
    checkbox.checked = alreadyAccepted;
    acceptBtn.disabled = !alreadyAccepted;

    // Non-dismissible on first visit; dismissible only if user already accepted and is reviewing
    closeBtn.classList.toggle('hidden', !(isReviewMode && alreadyAccepted));
    modal.classList.remove('hidden');
  }

  function initTermsCompliance() {
    document.querySelectorAll('.open-terms-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openTermsModal(true);
      });
    });

    if (!localStorage.getItem(TERMS_ACCEPTED_KEY)) {
      openTermsModal(false);
    }
  }

  // =========================================================================
  // INLINE LOGIN / REGISTER MODAL (FOR QUICK WORKSPACE AUTH)
  // =========================================================================
  function ensureAuthModal() {
    if (document.getElementById('quick-auth-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'quick-auth-modal';
    modal.className =
      'hidden fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4';

    modal.innerHTML = `
      <div class="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl shadow-black/70 space-y-5 relative">
        <button
          type="button"
          id="qa-close-btn"
          aria-label="Close login modal"
          class="absolute top-4 right-4 w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-sm font-bold transition-colors"
        >
          ✕
        </button>

        <div class="space-y-1 pr-8">
          <h3 class="text-xl font-extrabold text-white">Login / Register to Trade</h3>
          <p class="text-xs text-slate-400">Sign in to execute BUY / SELL practice trades and save your progress.</p>
        </div>

        <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
          <button type="button" id="qa-tab-login" class="py-2 rounded-lg text-xs font-bold bg-slate-800 text-emerald-400">Login</button>
          <button type="button" id="qa-tab-register" class="py-2 rounded-lg text-xs font-bold text-slate-400 hover:text-white">Register</button>
        </div>

        <div id="qa-alert" class="hidden rounded-xl p-3 text-xs font-medium"></div>

        <form id="qa-login-form" class="space-y-3.5">
          <div>
            <label for="qa-login-email" class="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Email</label>
            <input id="qa-login-email" type="email" required placeholder="you@example.com" class="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50" />
          </div>
          <div>
            <label for="qa-login-password" class="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Password</label>
            <input id="qa-login-password" type="password" required placeholder="Enter password" class="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50" />
          </div>
          <button id="qa-login-submit" type="submit" class="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/20 transition-all">
            Login &amp; Continue
          </button>
        </form>

        <form id="qa-register-form" class="hidden space-y-3.5">
          <div>
            <label for="qa-reg-name" class="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Full Name</label>
            <input id="qa-reg-name" type="text" required placeholder="e.g. Aarav Sharma" class="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50" />
          </div>
          <div>
            <label for="qa-reg-email" class="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Email</label>
            <input id="qa-reg-email" type="email" required placeholder="you@example.com" class="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50" />
          </div>
          <div>
            <label for="qa-reg-password" class="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Password</label>
            <input id="qa-reg-password" type="password" required minlength="6" placeholder="Min 6 characters" class="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50" />
          </div>
          <button id="qa-reg-submit" type="submit" class="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/20 transition-all">
            Create Free Account
          </button>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    const tabLogin = document.getElementById('qa-tab-login');
    const tabReg = document.getElementById('qa-tab-register');
    const loginForm = document.getElementById('qa-login-form');
    const regForm = document.getElementById('qa-register-form');
    const alertBox = document.getElementById('qa-alert');

    const showErr = (msg) => {
      alertBox.textContent = msg;
      alertBox.className = 'rounded-xl p-3 text-xs font-medium bg-rose-500/10 border border-rose-500/25 text-rose-300';
    };

    const switchMode = (isLogin) => {
      alertBox.className = 'hidden';
      loginForm.classList.toggle('hidden', !isLogin);
      regForm.classList.toggle('hidden', isLogin);
      tabLogin.className = isLogin ? 'py-2 rounded-lg text-xs font-bold bg-slate-800 text-emerald-400' : 'py-2 rounded-lg text-xs font-bold text-slate-400 hover:text-white';
      tabReg.className = !isLogin ? 'py-2 rounded-lg text-xs font-bold bg-slate-800 text-emerald-400' : 'py-2 rounded-lg text-xs font-bold text-slate-400 hover:text-white';
    };

    tabLogin.addEventListener('click', () => switchMode(true));
    tabReg.addEventListener('click', () => switchMode(false));

    document.getElementById('qa-close-btn').addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('qa-login-submit');
      const email = document.getElementById('qa-login-email').value.trim();
      const password = document.getElementById('qa-login-password').value;
      if (isDisposableEmail(email)) {
        showErr('Temporary / disposable email addresses (like @yopmail.com) are not allowed. Please use a valid personal email.');
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Logging in...';
      try {
        const res = await fetch(`${API_BASE}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || data.message || `Login failed (${res.status})`);
        setAuth(data.token, data.user);
        modal.classList.add('hidden');
        showToast('Logged in! You can now place trades ✓');
        window.dispatchEvent(new CustomEvent('tradesikho:auth-changed'));
      } catch (err) {
        showErr(err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Login & Continue';
      }
    });

    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('qa-reg-submit');
      const name = document.getElementById('qa-reg-name').value.trim();
      const email = document.getElementById('qa-reg-email').value.trim();
      const password = document.getElementById('qa-reg-password').value;
      if (isDisposableEmail(email)) {
        showErr('Temporary / disposable email addresses (like @yopmail.com) are not allowed. Please use a valid personal email.');
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Creating Account...';
      try {
        const res = await fetch(`${API_BASE}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || data.message || `Registration failed (${res.status})`);
        setAuth(data.token, data.user);
        modal.classList.add('hidden');
        showToast('Account created & Saved to Database ✓');
        window.dispatchEvent(new CustomEvent('tradesikho:auth-changed'));
      } catch (err) {
        showErr(err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Create Free Account';
      }
    });
  }

  function openAuthModal() {
    ensureAuthModal();
    const modal = document.getElementById('quick-auth-modal');
    if (modal) modal.classList.remove('hidden');
  }

  window.handleAuthFailure = handleAuthFailure;

  window.TradeSikhoAuth = {
    API_BASE,
    getToken,
    getUser,
    setAuth,
    clearAuth,
    isDisposableEmail,
    handleAuthFailure,
    verifySessionWithServer,
    isAdminUser,
    isProUser,
    getPlanTier,
    getAuthHeaders,
    renderNavbarAuth,
    openAuthModal,
    openProModal,
    closeProModal,
    openCheckoutForPlan,
    showToast,
    openTermsModal,
    isFreeLimitResponse,
    getLanguage,
    setLanguage,
  };

  document.addEventListener('DOMContentLoaded', () => {
    renderLanguageToggle();
    renderNavbarAuth();
    initTermsCompliance();
    verifySessionWithServer();
  });
})(window);
