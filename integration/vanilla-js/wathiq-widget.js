/**
 * Wathiq Trust Widget — Vanilla JS embed
 * ───────────────────────────────────────
 * Drop this script tag on any product page and call `WathiqWidget.init(...)`.
 *
 * Features:
 * - Tajawal font integration
 * - 'Scan with Wathiq' trigger button
 * - Modal popup with options & fixed sticky bottom 'Scan Now' button
 * - Safety verdict badge display
 *
 * Usage:
 *   <div id="wathiq-widget"></div>
 *   <script src="wathiq-widget.js"></script>
 *   <script>
 *     WathiqWidget.init({
 *       target: '#wathiq-widget',
 *       apiUrl: 'https://oilguard-backend.vercel.app/api/evaluate.js',
 *       productType: 'skin_serum',
 *       ingredients: ['Aqua', 'Niacinamide', 'Glycerin'],
 *       userProfile: { skinType: 'oily', allergies: [], conditions: [] },
 *       autoRun: false
 *     });
 *   </script>
 */
(function (global) {
  'use strict';

  const TIMEOUT_MS = 8000;
  const MAX_RETRIES = 2;

  const STYLE_ID = 'wathiq-widget-styles';
  const CSS = `
    @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap');

    .ww-box {
      font-family: 'Tajawal', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      border-radius: 12px;
      padding: 16px;
      border: 1px solid #e2e8f0;
      background: #fff;
      direction: rtl;
      text-align: right;
    }
    
    .ww-trigger-btn {
      width: 100%;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 14px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      transition: all 0.2s;
      direction: rtl;
      font-family: 'Tajawal', sans-serif;
    }
    .ww-trigger-btn:hover {
      background: #f1f5f9;
      border-color: #5A9C84;
      box-shadow: 0 4px 12px rgba(90, 156, 132, 0.15);
    }
    .ww-trigger-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .ww-trigger-title {
      font-size: 0.88rem;
      font-weight: 800;
      color: #1e293b;
    }
    .ww-trigger-badge {
      background: rgba(90, 156, 132, 0.12);
      color: #047857;
      border: 1px solid rgba(90, 156, 132, 0.3);
      padding: 4px 10px;
      border-radius: 50px;
      font-size: 0.76rem;
      font-weight: 700;
    }

    .ww-loading {
      display: flex;
      align-items: center;
      gap: 10px;
      color: #5A9C84;
      font-weight: 700;
      justify-content: center;
      padding: 20px 0;
      font-family: 'Tajawal', sans-serif;
    }
    .ww-spinner {
      width: 20px;
      height: 20px;
      border: 3px solid rgba(90,156,132,.2);
      border-top-color: #5A9C84;
      border-radius: 50%;
      animation: ww-spin 1s linear infinite;
      flex-shrink: 0;
    }
    @keyframes ww-spin { to { transform: rotate(360deg); } }

    .ww-error {
      border-color: #fecaca;
      background: #fef2f2;
      color: #b91c1c;
      font-size: 0.85rem;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-family: 'Tajawal', sans-serif;
    }
    .ww-retry-btn {
      align-self: flex-start;
      background: #b91c1c;
      color: #fff;
      border: none;
      padding: 6px 14px;
      border-radius: 8px;
      font-size: 0.8rem;
      cursor: pointer;
      font-family: 'Tajawal', sans-serif;
    }

    .ww-good    { border-color: #a7f3d0; background: #f0fdf4; }
    .ww-warning { border-color: #fde68a; background: #fffbeb; }
    .ww-danger  { border-color: #fecaca; background: #fef2f2; }

    .ww-powered {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.72rem;
      color: #94a3b8;
      margin-bottom: 6px;
    }
    .ww-score {
      display: inline-block;
      font-size: 0.78rem;
      font-weight: 800;
      padding: 3px 10px;
      border-radius: 8px;
      margin-bottom: 8px;
    }
    .ww-good    .ww-score { background: #d1fae5; color: #059669; }
    .ww-warning .ww-score { background: #fef3c7; color: #b45309; }
    .ww-danger  .ww-score { background: #fee2e2; color: #b91c1c; }

    .ww-verdict {
      font-weight: 800;
      font-size: 0.95rem;
      margin-bottom: 8px;
    }
    .ww-good    .ww-verdict { color: #059669; }
    .ww-warning .ww-verdict { color: #d97706; }
    .ww-danger  .ww-verdict { color: #dc2626; }

    .ww-alert {
      font-size: 0.8rem;
      margin-top: 4px;
      display: flex;
      align-items: flex-start;
      gap: 6px;
      line-height: 1.5;
    }
    .ww-alert-good    { color: #059669; }
    .ww-alert-warning { color: #b45309; }
    .ww-alert-danger  { color: #b91c1c; }

    .ww-edit-btn {
      background: transparent;
      border: 1px dashed #cbd5e1;
      color: #64748b;
      width: 100%;
      padding: 8px;
      border-radius: 8px;
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
      margin-top: 10px;
      font-family: 'Tajawal', sans-serif;
    }
    .ww-edit-btn:hover {
      background: #f8fafc;
      color: #334155;
    }

    /* ── Modal Overlay & Card ── */
    .ww-modal-overlay {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(15, 23, 42, 0.75);
      backdrop-filter: blur(4px);
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
      direction: rtl;
      font-family: 'Tajawal', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .ww-modal-card {
      background: #ffffff;
      border-radius: 20px;
      width: 100%;
      max-width: 480px;
      max-height: 85vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 20px 50px rgba(0,0,0,0.3);
      overflow: hidden;
      text-align: right;
    }
    .ww-modal-header {
      padding: 18px 20px;
      border-bottom: 1px solid #f1f5f9;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .ww-modal-title {
      font-size: 0.95rem;
      font-weight: 800;
      color: #0f172a;
    }
    .ww-modal-close {
      background: #f1f5f9;
      border: none;
      width: 30px; height: 30px;
      border-radius: 50%;
      cursor: pointer;
      color: #64748b;
      font-weight: bold;
    }
    .ww-modal-body {
      padding: 20px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
      flex: 1;
    }
    .ww-field-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .ww-field-label {
      font-size: 0.8rem;
      font-weight: 700;
      color: #475569;
    }
    .ww-chips-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .ww-chip-btn {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      color: #475569;
      padding: 6px 12px;
      border-radius: 50px;
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
      font-family: 'Tajawal', sans-serif;
      transition: all 0.2s;
    }
    .ww-chip-btn.active {
      background: #d1fae5;
      border-color: #10b981;
      color: #047857;
    }
    .ww-chip-btn.danger.active {
      background: #fee2e2;
      border-color: #ef4444;
      color: #b91c1c;
    }
    .ww-modal-footer {
      position: sticky;
      bottom: 0; left: 0; right: 0;
      background: #ffffff;
      padding: 14px 20px;
      border-top: 1px solid #f1f5f9;
    }
    .ww-scan-now-btn {
      width: 100%;
      background: #5A9C84;
      color: #ffffff;
      border: none;
      padding: 14px;
      border-radius: 12px;
      font-size: 1rem;
      font-weight: 800;
      cursor: pointer;
      font-family: 'Tajawal', sans-serif;
      box-shadow: 0 4px 12px rgba(90, 156, 132, 0.3);
    }
    .ww-scan-now-btn:hover { background: #4a8a72; }
  `;

  /* ── Options Data ── */
  const SKIN_TYPES = [
    { id: 'normal', name: 'عادية' },
    { id: 'oily',   name: 'دهنية' },
    { id: 'dry',    name: 'جافة' },
    { id: 'combo',  name: 'مختلطة' }
  ];

  const CONDITIONS = [
    { id: 'acne_prone', name: 'حب الشباب' },
    { id: 'sensitive_skin', name: 'بشرة حساسة' },
    { id: 'rosacea_prone', name: 'الوردية' },
    { id: 'eczema', name: 'الأكزيما' },
    { id: 'pregnancy_nursing', name: 'الحمل والرضاعة' }
  ];

  const ALLERGIES = [
    { id: 'nuts', name: 'المكسرات' },
    { id: 'fragrance', name: 'العطور' },
    { id: 'soy', name: 'الصويا' },
    { id: 'salicylates', name: 'الساليسيلات' }
  ];

  /* ── Helpers ── */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const tag = document.createElement('style');
    tag.id = STYLE_ID;
    tag.textContent = CSS;
    document.head.appendChild(tag);
  }

  function el(html) {
    const div = document.createElement('div');
    div.innerHTML = html.trim();
    return div.firstChild;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function themeFor(safetyScore, matchStatus) {
    if (matchStatus === 'danger' || safetyScore < 40) {
      return { cls: 'ww-danger', title: 'غير مناسب لاحتياجاتك' };
    }
    if (matchStatus === 'warning' || safetyScore < 75) {
      return { cls: 'ww-warning', title: 'يحتوي على ملاحظات' };
    }
    return { cls: 'ww-good', title: 'آمن ومناسب لاحتياجاتك' };
  }

  function alertIconText(type) {
    if (type === 'good')    return '✓';
    if (type === 'warning') return 'ℹ';
    return '⚠';
  }

  function validateInput({ ingredients, productType }) {
    const errors = [];
    if (!Array.isArray(ingredients) || ingredients.length === 0) {
      errors.push('لم يتم توفير أي مكونات.');
    } else if (ingredients.length > 60) {
      errors.push('عدد المكونات كبير جداً (الحد الأقصى 60).');
    }
    if (!productType) {
      errors.push('لم يتم تحديد نوع المنتج.');
    }
    return errors;
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  /* ── Fetch with retry + timeout ── */
  async function fetchWithRetry(url, options) {
    let lastErr;
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      try {
        const res = await fetch(url, { ...options, signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) {
          if ((res.status >= 500 || res.status === 429) && attempt < MAX_RETRIES) {
            await sleep(300 * 2 ** attempt);
            continue;
          }
          const body = await res.json().catch(() => ({}));
          const err = new Error(body.error || `Request failed (${res.status})`);
          err.status = res.status;
          throw err;
        }
        return await res.json();
      } catch (err) {
        clearTimeout(timer);
        lastErr = err;
        const isAbort = err.name === 'AbortError';
        if (attempt === MAX_RETRIES) break;
        if (isAbort || !err.status) {
          await sleep(300 * 2 ** attempt);
          continue;
        }
        throw err;
      }
    }
    if (lastErr && lastErr.name === 'AbortError') {
      lastErr = new Error('استغرق التحليل وقتاً طويلاً. حاول مرة أخرى.');
    }
    throw lastErr || new Error('خطأ غير معروف.');
  }

  /* ── Widget Instance ── */
  function WathiqWidgetInstance(config) {
    const state = { 
      container: null, 
      config, 
      profile: config.userProfile || { skinType: 'oily', conditions: [], allergies: [] },
      modalEl: null 
    };

    function mount() {
      state.container = typeof config.target === 'string'
        ? document.querySelector(config.target)
        : config.target;

      if (!state.container) {
        console.error('[WathiqWidget] target not found:', config.target);
        return;
      }
      injectStyles();
      renderTrigger();
      if (config.autoRun) run();
    }

    function renderTrigger() {
      const trigger = el(`
        <button type="button" className="ww-trigger-btn" class="ww-trigger-btn">
          <div class="ww-trigger-left">
            <span class="ww-trigger-title">افحص الملاءمة مع وثيق (Scan with Wathiq)</span>
          </div>
          <span class="ww-trigger-badge">🔍 فحص الأمان</span>
        </button>
      `);
      trigger.addEventListener('click', openModal);
      state.container.replaceChildren(trigger);
    }

    function renderLoading() {
      state.container.replaceChildren(
        el(`<div class="ww-loading"><div class="ww-spinner"></div>جاري فحص الأمان والملاءمة…</div>`)
      );
    }

    function renderError(message, onRetry) {
      const box = el(`
        <div class="ww-box ww-error">
          <span>${escapeHtml(message)}</span>
          <button class="ww-retry-btn" type="button">حاول مرة أخرى</button>
        </div>
      `);
      box.querySelector('.ww-retry-btn').addEventListener('click', onRetry);
      state.container.replaceChildren(box);
    }

    function renderResult(data) {
      const theme = themeFor(data.safetyScore, data.matchStatus);
      const alerts = (data.alerts || []).slice(0, 3);
      const alertsHtml = alerts
        .map((a) => `
          <div class="ww-alert ww-alert-${escapeHtml(a.type || 'warning')}">
            <span>${alertIconText(a.type)}</span>
            <span>${escapeHtml(a.text || '')}</span>
          </div>`)
        .join('');

      const box = el(`
        <div class="ww-box ${theme.cls}">
          <div class="ww-powered">
            <span>🔍</span>
            <span>محلل بواسطة وثيق</span>
          </div>
          <span class="ww-score">مستوى الأمان: ${Number(data.safetyScore) || 0}%</span>
          <div class="ww-verdict">${escapeHtml(theme.title)}</div>
          ${alertsHtml}
          <button class="ww-edit-btn" type="button">⚙️ تعديل التفضيلات (Scan with Wathiq)</button>
        </div>
      `);

      box.querySelector('.ww-edit-btn').addEventListener('click', openModal);
      state.container.replaceChildren(box);
    }

    function openModal() {
      if (state.modalEl) state.modalEl.remove();

      const modalHtml = `
        <div class="ww-modal-overlay">
          <div class="ww-modal-card">
            <div class="ww-modal-header">
              <span class="ww-modal-title">افحص الملاءمة والأمان مع وثيق</span>
              <button class="ww-modal-close" type="button">✕</button>
            </div>
            
            <div class="ww-modal-body">
              <div class="ww-field-group">
                <span class="ww-field-label">نوع البشرة:</span>
                <div class="ww-chips-row" id="ww-skin-chips">
                  ${SKIN_TYPES.map(s => `
                    <button type="button" class="ww-chip-btn ${state.profile.skinType === s.id ? 'active' : ''}" data-val="${s.id}">${s.name}</button>
                  `).join('')}
                </div>
              </div>

              <div class="ww-field-group">
                <span class="ww-field-label">الحالات الصحية (اختياري):</span>
                <div class="ww-chips-row" id="ww-cond-chips">
                  ${CONDITIONS.map(c => `
                    <button type="button" class="ww-chip-btn ${(state.profile.conditions || []).includes(c.id) ? 'active' : ''}" data-val="${c.id}">${c.name}</button>
                  `).join('')}
                </div>
              </div>

              <div class="ww-field-group">
                <span class="ww-field-label">الحساسيات (اختياري):</span>
                <div class="ww-chips-row" id="ww-alg-chips">
                  ${ALLERGIES.map(a => `
                    <button type="button" class="ww-chip-btn danger ${(state.profile.allergies || []).includes(a.id) ? 'active' : ''}" data-val="${a.id}">${a.name}</button>
                  `).join('')}
                </div>
              </div>
            </div>

            <div class="ww-modal-footer">
              <button class="ww-scan-now-btn" type="button">⚡ افحص الآن (Scan Now)</button>
            </div>
          </div>
        </div>
      `;

      state.modalEl = el(modalHtml);

      // Close modal events
      state.modalEl.querySelector('.ww-modal-close').addEventListener('click', closeModal);
      state.modalEl.addEventListener('click', (e) => {
        if (e.target === state.modalEl) closeModal();
      });

      // Skin chips logic
      state.modalEl.querySelectorAll('#ww-skin-chips .ww-chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.modalEl.querySelectorAll('#ww-skin-chips .ww-chip-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          state.profile.skinType = btn.dataset.val;
        });
      });

      // Conditions logic
      state.modalEl.querySelectorAll('#ww-cond-chips .ww-chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          btn.classList.toggle('active');
          const val = btn.dataset.val;
          state.profile.conditions = state.profile.conditions || [];
          if (btn.classList.contains('active')) {
            if (!state.profile.conditions.includes(val)) state.profile.conditions.push(val);
          } else {
            state.profile.conditions = state.profile.conditions.filter(c => c !== val);
          }
        });
      });

      // Allergies logic
      state.modalEl.querySelectorAll('#ww-alg-chips .ww-chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          btn.classList.toggle('active');
          const val = btn.dataset.val;
          state.profile.allergies = state.profile.allergies || [];
          if (btn.classList.contains('active')) {
            if (!state.profile.allergies.includes(val)) state.profile.allergies.push(val);
          } else {
            state.profile.allergies = state.profile.allergies.filter(a => a !== val);
          }
        });
      });

      // Sticky Scan Now button click
      state.modalEl.querySelector('.ww-scan-now-btn').addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeModal();
        run();
      });

      document.body.appendChild(state.modalEl);
    }

    function closeModal() {
      if (state.modalEl) {
        state.modalEl.remove();
        state.modalEl = null;
      }
    }

    async function run(overrides) {
      const runConfig = { ...state.config, userProfile: state.profile, ...overrides };

      const validationErrors = validateInput(runConfig);
      if (validationErrors.length) {
        renderError(validationErrors.join(' '), () => run(overrides));
        return;
      }

      renderLoading();

      const payload = {
        ...(runConfig.storeId ? { store_id: runConfig.storeId } : {}),
        ingredients_list: runConfig.ingredients,
        product_type: runConfig.productType,
        user_profile: runConfig.userProfile || {},
        selected_claims: runConfig.selectedClaims || [],
      };

      try {
        const data = await fetchWithRetry(runConfig.apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        renderResult({
          safetyScore: data.safety?.score ?? data.safetyScore ?? 0,
          matchStatus: data.personalMatch?.status ?? data.matchStatus ?? 'unknown',
          alerts: data.user_specific_alerts ?? data.alerts ?? [],
        });
      } catch (err) {
        console.error('[WathiqWidget] analysis failed:', err);
        renderError(
          err.message || 'تعذر الاتصال بخدمة التحليل.',
          () => run(overrides)
        );
      }
    }

    mount();
    return {
      run,
      openModal,
      update: (overrides) => Object.assign(state.config, overrides),
    };
  }

  /* ── Public API ── */
  global.WathiqWidget = {
    init(config) {
      return WathiqWidgetInstance(config);
    },
  };

})(window);
