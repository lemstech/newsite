/**
 * Lems Technologies - Luxury Partner Terminal Application
 * Full Vector SVG Icons • Chart.js Interactive Analytics • Default NGN
 * Applied Hick's Law UX & Comprehensive Entity Editing
 */

document.addEventListener('DOMContentLoaded', () => {
  const store = window.lemsStore;
  const auth = window.lemsAuth;

  // Cache Layout Containers
  const authSection = document.getElementById('auth-section');
  const terminalLayout = document.getElementById('terminal-layout');
  const loginForm = document.getElementById('login-form');
  const loginAlert = document.getElementById('login-alert');
  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  const logoutBtn = document.getElementById('logout-btn');
  const currencySelect = document.getElementById('currency-select');

  // Sidebar Elements
  const sidebarUserName = document.getElementById('sidebar-user-name');
  const sidebarUserTag = document.getElementById('sidebar-user-tag');
  const sidebarUserAvatar = document.getElementById('sidebar-user-avatar');
  const adminNavGroup = document.getElementById('admin-nav-group');
  const pageTitle = document.getElementById('page-title');
  const pageSubtitle = document.getElementById('page-subtitle');
  const topActionBtn = document.getElementById('top-action-btn');

  // Modals & Forms
  const partnerModal = document.getElementById('partner-modal');
  const partnerForm = document.getElementById('partner-form');
  const softwareModal = document.getElementById('software-modal');
  const softwareForm = document.getElementById('software-form');
  const saasModal = document.getElementById('saas-modal');
  const saasForm = document.getElementById('saas-form');
  const financialsModal = document.getElementById('financials-modal');
  const financialsForm = document.getElementById('financials-form');
  const announcementModal = document.getElementById('announcement-modal');
  const announcementForm = document.getElementById('announcement-form');

  // Chart instances
  let growthChartInstance = null;
  let distributionChartInstance = null;
  let partnerDividendChartInstance = null;

  // Track active edit targets (null = create new)
  let activeEditPartnerId = null;
  let activeEditSoftwareId = null;
  let activeEditSaasId = null;

  // Timeframe and Date Filtering State (1M, 2M, 5M, 1Y, DATE)
  let activeTimeframe = '1Y';
  let customDateRange = { from: '2025-12', to: '2026-11' };

  function getTimeframeData() {
    const all = store.data.monthlyGrowth || [];
    if (activeTimeframe === '1M') {
      if (store.data.weeklyBreakdownNov && store.data.weeklyBreakdownNov.length > 0) {
        return {
          labels: store.data.weeklyBreakdownNov.map(w => w.label),
          swData: store.data.weeklyBreakdownNov.map(w => w.softwareRevenue),
          saasData: store.data.weeklyBreakdownNov.map(w => (w.saasMrr * 12)),
          profitData: store.data.weeklyBreakdownNov.map(w => w.netProfit)
        };
      }
      const slice = all.slice(-1);
      return {
        labels: slice.map(g => g.month),
        swData: slice.map(g => g.softwareRevenue),
        saasData: slice.map(g => g.saasMrr * 12),
        profitData: slice.map(g => g.netProfit)
      };
    } else if (activeTimeframe === '2M') {
      const slice = all.slice(-2);
      return {
        labels: slice.map(g => g.month),
        swData: slice.map(g => g.softwareRevenue),
        saasData: slice.map(g => g.saasMrr * 12),
        profitData: slice.map(g => g.netProfit)
      };
    } else if (activeTimeframe === '5M') {
      const slice = all.slice(-5);
      return {
        labels: slice.map(g => g.month),
        swData: slice.map(g => g.softwareRevenue),
        saasData: slice.map(g => g.saasMrr * 12),
        profitData: slice.map(g => g.netProfit)
      };
    } else if (activeTimeframe === 'DATE') {
      const from = customDateRange.from;
      const to = customDateRange.to;
      let filtered = all.filter(g => (!from || g.iso >= from) && (!to || g.iso <= to));
      if (filtered.length === 0) filtered = all.slice(-3);
      return {
        labels: filtered.map(g => g.month),
        swData: filtered.map(g => g.softwareRevenue),
        saasData: filtered.map(g => g.saasMrr * 12),
        profitData: filtered.map(g => g.netProfit)
      };
    } else { // 1Y
      return {
        labels: all.map(g => g.month),
        swData: all.map(g => g.softwareRevenue),
        saasData: all.map(g => g.saasMrr * 12),
        profitData: all.map(g => g.netProfit)
      };
    }
  }

  function init() {
    setupEventListeners();
    checkAuthAndRender();
  }

  function checkAuthAndRender() {
    if (auth.isAuthenticated()) {
      authSection.style.display = 'none';
      terminalLayout.style.display = 'grid';
      renderSidebarProfile();
      renderAllPanes();
    } else {
      authSection.style.display = 'grid';
      terminalLayout.style.display = 'none';
    }
  }

  function renderSidebarProfile() {
    const user = auth.getCurrentUser();
    if (!user) return;

    // Refresh from store in case details were updated
    const liveUser = store.data.users.find(u => u.id === user.id) || user;

    sidebarUserName.textContent = liveUser.name || liveUser.email;
    sidebarUserAvatar.textContent = (liveUser.name || liveUser.email).charAt(0).toUpperCase();

    if (liveUser.role === 'admin') {
      sidebarUserTag.textContent = 'Executive Admin';
      sidebarUserTag.className = 'profile-tag admin';
      if (adminNavGroup) adminNavGroup.style.display = 'block';
    } else {
      sidebarUserTag.textContent = `${liveUser.equityShare || 0}% Equity Partner`;
      sidebarUserTag.className = 'profile-tag';
      if (adminNavGroup) adminNavGroup.style.display = 'none';
    }

    if (currencySelect) {
      currencySelect.value = store.getCurrency();
    }
  }

  function renderAllPanes() {
    const metrics = store.calculateMetrics();
    const user = auth.getCurrentUser();
    const liveUser = store.data.users.find(u => u.id === (user && user.id)) || user;

    // Last-updated stamp in topbar
    const updatedTag = document.getElementById('last-updated-tag');
    if (updatedTag && store.data.lastUpdated) {
      const dt = new Date(store.data.lastUpdated);
      updatedTag.textContent = `Updated ${dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${dt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
    }

    renderOverviewPane(metrics, liveUser);
    renderSoftwarePane();
    renderSaasPane();
    renderStatementPane(metrics, liveUser);
    renderPayoutHistory(metrics, liveUser);
    renderPipelinePane();
    renderDocumentsPane();
    renderCharts(metrics, liveUser);

    if (auth.isAdmin()) {
      renderAdminPanes(metrics);
      renderCapTable();
      renderAuditLog();
      populateFxForm();
    }
  }

  // --- Pane 1: Overview ---
  function renderOverviewPane(metrics, user) {
    const companyProfitEl = document.getElementById('ov-company-profit');
    const partnerEarningsEl = document.getElementById('ov-partner-earnings');
    const partnerLabelEl = document.getElementById('ov-partner-label');
    const partnerSubEl = document.getElementById('ov-partner-sub');
    const softwareSoldEl = document.getElementById('ov-software-sold');
    const saasMrrEl = document.getElementById('ov-saas-mrr');

    if (companyProfitEl) {
      companyProfitEl.textContent = store.formatMoney(metrics.combinedTotalGrossProfit);
    }

    if (user && user.role === 'admin') {
      if (partnerLabelEl) partnerLabelEl.textContent = 'Net Disbursable Pool';
      if (partnerEarningsEl) partnerEarningsEl.textContent = store.formatMoney(metrics.netDisbursableProfit);
      if (partnerSubEl) partnerSubEl.textContent = `After ${store.data.financials.retainedEarningsPercentage}% operational reserve`;
    } else {
      const share = user ? (user.equityShare || 0) : 0;
      if (partnerLabelEl) partnerLabelEl.textContent = `Your Accrued Return (${share}%)`;
      if (partnerEarningsEl) partnerEarningsEl.textContent = store.formatMoney(metrics.partnerAccruedDividend);
      if (partnerSubEl) partnerSubEl.textContent = `Allocated from ${store.formatMoney(metrics.netDisbursableProfit)} net pool`;
    }

    if (softwareSoldEl) {
      softwareSoldEl.textContent = `${metrics.totalSoftwareSold} units`;
      document.getElementById('ov-software-sub').textContent = `${metrics.totalSoftwareCount} active software packages`;
    }

    if (saasMrrEl) {
      saasMrrEl.textContent = store.formatMoney(metrics.totalSaasMRR);
      document.getElementById('ov-saas-sub').textContent = `${metrics.activeSaasCount} live platforms • ${metrics.totalSaasUsers.toLocaleString()} users`;
    }

    // Top software preview table
    const previewTbody = document.getElementById('ov-software-preview-tbody');
    if (previewTbody) {
      previewTbody.innerHTML = store.data.softwareProducts.slice(0, 4).map(sw => `
        <tr>
          <td>
            <strong>${sw.name}</strong><br>
            <span style="font-size:11px; color:var(--text-muted)">${sw.category}</span>
          </td>
          <td><strong>${sw.unitsSold}</strong> licenses</td>
          <td>${store.formatMoney(sw.unitPrice)}</td>
          <td><span style="color:var(--emerald-dark); font-weight:700;">${store.formatMoney(sw.netProfit)}</span></td>
          <td><span class="status-badge live">${sw.status || 'Active'}</span></td>
          <td>
            <button class="btn-icon-action" onclick="window.openSoftwareDetailsModal('${sw.id}')" title="Inspect Software Dossier">
              <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              Details
            </button>
          </td>
        </tr>
      `).join('');
    }

    // Executive Bulletins Feed
    renderAnnouncementsFeed();
  }

  // --- Executive Bulletins Renderer ---
  function renderAnnouncementsFeed() {
    const annList = document.getElementById('ov-announcements-list');
    if (!annList) return;

    if (!store.data.announcements || store.data.announcements.length === 0) {
      annList.innerHTML = `<div style="text-align:center; padding:24px; color:var(--text-muted)">No executive bulletins posted.</div>`;
      return;
    }

    const isAdmin = auth.isAdmin();
    const sorted = [...store.data.announcements].sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));

    annList.innerHTML = sorted.map(ann => {
      const isPinned = Boolean(ann.isPinned);
      const tagClass = ann.badgeColor || 'emerald';
      return `
        <article class="bulletin-card ${isPinned ? 'pinned' : ''}">
          <div class="bulletin-top-strip">
            <span class="bulletin-tag ${tagClass}">${ann.category || 'EXECUTIVE UPDATE'}</span>
            <div style="display:flex; align-items:center; gap:0.45rem;">
              ${isPinned ? `
                <span style="font-size:11px; font-weight:600; color:var(--mint); display:flex; align-items:center; gap:4px;">
                  Pinned
                </span>
              ` : ''}
              ${isAdmin ? `
                <div class="bulletin-admin-actions">
                  <button type="button" class="bulletin-mini-btn" onclick="window.togglePinAnnouncement('${ann.id}')">${isPinned ? 'Unpin' : 'Pin'}</button>
                  <button type="button" class="bulletin-mini-btn" onclick="window.openEditAnnouncementModal('${ann.id}')">Edit</button>
                  <button type="button" class="bulletin-mini-btn danger" onclick="window.deleteAnnouncement('${ann.id}')">Delete</button>
                </div>
              ` : ''}
            </div>
          </div>

          <h3 class="bulletin-headline">${ann.title}</h3>
          <p class="bulletin-body-text">${ann.body}</p>

          <div class="bulletin-author-row">
            <div class="author-meta">
              <div class="author-monogram">${(ann.author || 'Lems').charAt(0)}</div>
              <div class="author-names">
                <div class="author-name-text">${ann.author || 'Lems Technologies Board'}</div>
                <div class="author-role-text">${ann.authorRole || 'Executive Leadership'}</div>
              </div>
            </div>
            <div class="bulletin-date-badge">
              <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.253 18.75m3-15h18m-18 3h18M6 7.5h12M6 10.5h12M6 13.5h12"/></svg>
              ${ann.date} • ${ann.readTime || '2 min read'}
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // --- Interactive Luxury Charts & Asset Allocation ---
  function renderCharts(metrics, user) {
    const currKey = store.getCurrency();
    const curr = store.data.currencies[currKey] || store.data.currencies.NGN;
    const rate = curr.rate;
    const symbol = curr.symbol;

    // 1. Update Asset Allocation Breakdown Deck
    const swRevenue = metrics.totalSoftwareRevenue * rate;
    const saasRevenue = metrics.totalSaasARR * rate;
    const customRevenue = (metrics.totalSoftwareRevenue * 0.22) * rate;
    const totalYield = swRevenue + saasRevenue + customRevenue || 1;

    const swPct = Math.round((swRevenue / totalYield) * 100);
    const saasPct = Math.round((saasRevenue / totalYield) * 100);
    const customPct = Math.max(0, 100 - swPct - saasPct);

    const barSw = document.getElementById('alloc-bar-sw');
    const barSaas = document.getElementById('alloc-bar-saas');
    const barCustom = document.getElementById('alloc-bar-custom');

    if (barSw) barSw.style.width = `${swPct}%`;
    if (barSaas) barSaas.style.width = `${saasPct}%`;
    if (barCustom) barCustom.style.width = `${customPct}%`;

    const valSw = document.getElementById('alloc-val-sw');
    const pctSw = document.getElementById('alloc-pct-sw');
    if (valSw) valSw.textContent = store.formatMoney(metrics.totalSoftwareRevenue);
    if (pctSw) pctSw.textContent = `${swPct}% Share`;

    const valSaas = document.getElementById('alloc-val-saas');
    const pctSaas = document.getElementById('alloc-pct-saas');
    if (valSaas) valSaas.textContent = store.formatMoney(metrics.totalSaasARR);
    if (pctSaas) pctSaas.textContent = `${saasPct}% Share`;

    const valCustom = document.getElementById('alloc-val-custom');
    const pctCustom = document.getElementById('alloc-pct-custom');
    if (valCustom) valCustom.textContent = store.formatMoney(metrics.totalSoftwareRevenue * 0.22);
    if (pctCustom) pctCustom.textContent = `${customPct}% Share`;

    // Update Hero Callout in Chart Header
    const heroRunrate = document.getElementById('chart-hero-runrate');
    if (heroRunrate) {
      heroRunrate.textContent = store.formatMoney(metrics.combinedTotalGrossProfit);
    }

    if (typeof Chart === 'undefined') return;

    // 2. Chart 1: Financial Growth Trajectory (Smooth Spline Gradient Area)
    const growthCanvas = document.getElementById('growthChart');
    if (growthCanvas) {
      if (growthChartInstance) growthChartInstance.destroy();

      const ctx = growthCanvas.getContext('2d');
      const blueGradient = ctx.createLinearGradient(0, 0, 0, 230);
      blueGradient.addColorStop(0, 'rgba(0, 118, 255, 0.22)');
      blueGradient.addColorStop(0.65, 'rgba(0, 118, 255, 0.04)');
      blueGradient.addColorStop(1, 'rgba(0, 118, 255, 0.00)');

      const tfData = getTimeframeData();
      const labels = tfData.labels;
      const swData = tfData.swData.map(v => v * rate);
      const saasData = tfData.saasData.map(v => v * rate);
      const profitData = tfData.profitData.map(v => v * rate);

      growthChartInstance = new Chart(growthCanvas, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Distributable Profit',
              data: profitData,
              borderColor: '#0076ff',
              backgroundColor: blueGradient,
              fill: true,
              tension: 0.38,
              borderWidth: 2.6,
              pointBackgroundColor: '#ffffff',
              pointBorderColor: '#0076ff',
              pointBorderWidth: 2.4,
              pointRadius: 3.5,
              pointHoverRadius: 6,
              pointHoverBackgroundColor: '#0076ff',
              pointHoverBorderColor: '#ffffff',
              pointHoverBorderWidth: 2
            },
            {
              label: 'Software Sales',
              data: swData,
              borderColor: '#000b39',
              backgroundColor: 'transparent',
              borderDash: [5, 4],
              tension: 0.38,
              borderWidth: 2,
              pointRadius: 0,
              pointHoverRadius: 4
            },
            {
              label: 'SaaS Run-Rate',
              data: saasData,
              borderColor: '#10d07f',
              backgroundColor: 'transparent',
              tension: 0.38,
              borderWidth: 2,
              pointRadius: 0,
              pointHoverRadius: 4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: {
            mode: 'index',
            intersect: false
          },
          plugins: {
            legend: {
              position: 'top',
              align: 'end',
              labels: {
                boxWidth: 8,
                usePointStyle: true,
                pointStyle: 'circle',
                font: { family: 'DM Sans', size: 11, weight: '600' },
                color: '#4b4c52',
                padding: 16
              }
            },
            tooltip: {
              backgroundColor: '#000b39',
              titleFont: { family: 'Plus Jakarta Sans', size: 12, weight: '600' },
              bodyFont: { family: 'DM Sans', size: 11 },
              padding: 12,
              cornerRadius: 10,
              boxPadding: 4,
              callbacks: {
                label: (ctx) => `  ${ctx.dataset.label}: ${symbol}${new Intl.NumberFormat('en-US').format(Math.round(ctx.parsed.y))}`
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { font: { family: 'DM Sans', size: 11, weight: '500' }, color: '#8b8c91' }
            },
            y: {
              border: { dash: [4, 4] },
              grid: { color: 'rgba(17, 18, 20, 0.06)' },
              ticks: {
                font: { family: 'DM Sans', size: 10 },
                color: '#8b8c91',
                callback: (val) => `${symbol}${new Intl.NumberFormat('en-US', { notation: 'compact' }).format(val)}`
              }
            }
          }
        }
      });
    }

    // 3. Chart 2: Partner Dividend Accumulation (on Statement pane)
    const partnerCanvas = document.getElementById('partnerDividendChart');
    if (partnerCanvas) {
      if (partnerDividendChartInstance) partnerDividendChartInstance.destroy();

      const pCtx = partnerCanvas.getContext('2d');
      const pGradient = pCtx.createLinearGradient(0, 0, 0, 140);
      pGradient.addColorStop(0, 'rgba(0, 118, 255, 0.25)');
      pGradient.addColorStop(0.7, 'rgba(0, 118, 255, 0.04)');
      pGradient.addColorStop(1, 'rgba(0, 118, 255, 0.00)');

      const isPartner = user && user.role === 'partner';
      const dividend = isPartner ? metrics.partnerAccruedDividend : metrics.netDisbursableProfit;
      const quarterPoints = [
        dividend * 0.22,
        dividend * 0.48,
        dividend * 0.74,
        dividend
      ];

      partnerDividendChartInstance = new Chart(partnerCanvas, {
        type: 'line',
        data: {
          labels: ['Q1 2026', 'Q2 2026', 'Q3 2026', 'Q4 2026 (Audited)'],
          datasets: [{
            label: isPartner ? 'Accrued Return' : 'Total Net Pool',
            data: quarterPoints,
            borderColor: '#0076ff',
            backgroundColor: pGradient,
            fill: true,
            tension: 0.35,
            borderWidth: 2.6,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#0076ff',
            pointBorderWidth: 2.4,
            pointRadius: 4.5,
            pointHoverRadius: 7
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#000b39',
              titleFont: { family: 'Plus Jakarta Sans', size: 12, weight: '600' },
              bodyFont: { family: 'DM Sans', size: 11 },
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                label: (ctx) => ` Cumulative: ${symbol}${new Intl.NumberFormat('en-US').format(Math.round(ctx.parsed.y))}`
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { font: { family: 'DM Sans', size: 11, weight: '500' }, color: '#8b8c91' }
            },
            y: {
              border: { dash: [4, 4] },
              grid: { color: 'rgba(17, 18, 20, 0.06)' },
              ticks: {
                font: { family: 'DM Sans', size: 10 },
                color: '#8b8c91',
                callback: (val) => `${symbol}${new Intl.NumberFormat('en-US', { notation: 'compact' }).format(val)}`
              }
            }
          }
        }
      });
    }
  }

  // --- Pane 2: Software Lab ---
  function renderSoftwarePane() {
    const tbody = document.getElementById('software-catalog-tbody');
    if (!tbody) return;

    if (store.data.softwareProducts.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:32px; color:var(--text-muted)">No software products onboarded yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = store.data.softwareProducts.map(sw => `
      <tr>
        <td>
          <strong style="font-size:14px;">${sw.name}</strong><br>
          <span style="font-size:11px; color:var(--text-muted)">Released: ${sw.releaseDate || '2024'}</span>
        </td>
        <td><span class="tag-bubble cobalt">${sw.category}</span></td>
        <td>${store.formatMoney(sw.unitPrice)}</td>
        <td><strong>${sw.unitsSold}</strong> licenses</td>
        <td>${store.formatMoney(sw.totalRevenue)}</td>
        <td><strong style="color:var(--emerald-dark);">${store.formatMoney(sw.netProfit)}</strong></td>
        <td><span class="status-badge ${sw.status === 'Active' ? 'live' : 'scaling'}">${sw.status}</span></td>
        <td>
          <button class="btn-icon-action" onclick="window.openSoftwareDetailsModal('${sw.id}')" title="Inspect Complete Software Dossier">
            <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
            View Dossier
          </button>
        </td>
      </tr>
    `).join('');
  }

  // --- Pane 3: SaaS Fleet ---
  function renderSaasPane() {
    const grid = document.getElementById('saas-fleet-container');
    if (!grid) return;

    grid.innerHTML = store.data.saasProducts.map(saas => {
      let badgeClass = 'live';
      if (saas.status === 'scaling') badgeClass = 'scaling';
      if (saas.status === 'beta') badgeClass = 'beta';
      if (saas.status === 'development' || saas.status === 'maintenance') badgeClass = 'development';

      return `
        <div class="saas-fleet-card">
          <div>
            <div class="fleet-top">
              <div class="fleet-title-area">
                <div class="fleet-avatar ${saas.logo ? 'has-logo' : ''}">${saas.logo ? `<img src="${saas.logo}" alt="${saas.name} logo">` : saas.name.substring(0, 2).toUpperCase()}</div>
                <div>
                  <div class="fleet-name">${saas.name}</div>
                  <div class="fleet-desc">${saas.tagline}</div>
                </div>
              </div>
              <span class="status-badge ${badgeClass}">${saas.status}</span>
            </div>

            <div class="fleet-stats-strip">
              <div class="fleet-stat-cell">
                <div class="stat-lbl">Monthly Run-Rate</div>
                <div class="stat-val" style="color:var(--emerald-dark);">${store.formatMoney(saas.mrr)}</div>
              </div>
              <div class="fleet-stat-cell">
                <div class="stat-lbl">Annualized ARR</div>
                <div class="stat-val">${store.formatMoney(saas.arr)}</div>
              </div>
              <div class="fleet-stat-cell">
                <div class="stat-lbl">Active Users</div>
                <div class="stat-val">${(saas.activeUsers || 0).toLocaleString()}</div>
              </div>
              <div class="fleet-stat-cell">
                <div class="stat-lbl">Uptime SLA</div>
                <div class="stat-val" style="color:var(--cobalt-dark); font-size:14px;">${saas.uptime || '99.9%'}</div>
              </div>
            </div>
          </div>

          <div class="fleet-footer">
            <span style="font-size:11px; font-weight:600; color:var(--emerald-dark);">${saas.growthRate || '+12% MoM'}</span>
            <a href="${saas.url || '#'}" target="_blank" class="btn-action-secondary" style="padding:5px 14px; font-size:11px; text-decoration:none;">
              Launch App ↗
            </a>
          </div>
        </div>
      `;
    }).join('');
  }

  // --- Pane 4: Dividend Ledger ---
  function renderStatementPane(metrics, user) {
    const isPartner = user && user.role === 'partner';
    const sharePct = isPartner ? (user.equityShare || 0) : 100;

    const stName = document.getElementById('ledger-partner-name');
    const stEmail = document.getElementById('ledger-partner-email');
    const stShare = document.getElementById('ledger-partner-share');
    const stGross = document.getElementById('ledger-gross-profit');
    const stReserve = document.getElementById('ledger-reserve-amount');
    const stDisbursable = document.getElementById('ledger-disbursable-pool');
    const stTotal = document.getElementById('ledger-final-total');
    const stPeriod = document.getElementById('ledger-fiscal-period');

    if (stName) stName.textContent = user ? user.name : 'Partner';
    if (stEmail) stEmail.textContent = user ? user.email : '';
    if (stShare) stShare.textContent = isPartner ? `${sharePct}% Equity Stake` : 'Executive Administration';
    if (stPeriod) stPeriod.textContent = store.data.financials.fiscalPeriod;

    if (stGross) stGross.textContent = store.formatMoney(metrics.combinedTotalGrossProfit);
    if (stReserve) stReserve.textContent = `-${store.formatMoney(metrics.retainedReserveAmount)} (${store.data.financials.retainedEarningsPercentage}%)`;
    if (stDisbursable) stDisbursable.textContent = store.formatMoney(metrics.netDisbursableProfit);

    const totalVal = isPartner ? metrics.partnerAccruedDividend : metrics.netDisbursableProfit;
    if (stTotal) stTotal.textContent = store.formatMoney(totalVal);

    updateGrowthProjector(sharePct);
  }

  function updateGrowthProjector(sharePct) {
    const slider = document.getElementById('projector-scale-slider');
    const multiplierLbl = document.getElementById('projector-multiplier-lbl');
    const resultLbl = document.getElementById('projector-payout-result');

    if (!slider || !resultLbl) return;

    const factor = parseFloat(slider.value) / 100;
    const baseProfit = store.calculateMetrics().netDisbursableProfit;
    const projectedProfit = baseProfit * factor;
    const partnerCut = projectedProfit * (sharePct / 100);

    if (multiplierLbl) multiplierLbl.textContent = `${slider.value}% run-rate`;
    resultLbl.textContent = store.formatMoney(partnerCut);
  }

  // --- Admin Panes: Partners, Software, SaaS, Financials ---
  function renderAdminPanes(metrics) {
    // 1. Partners Table (With Vector Icons & Full Editing)
    const partnersTbody = document.getElementById('admin-partners-table-body');
    if (partnersTbody) {
      const partners = store.data.users.filter(u => u.role === 'partner');
      const netPool = metrics.netDisbursableProfit;

      partnersTbody.innerHTML = partners.map(p => {
        const dividend = netPool * ((p.equityShare || 0) / 100);
        return `
          <tr>
            <td>
              <strong style="color:var(--text-primary); font-size:13px;">${p.name}</strong><br>
              <span style="font-size:11px; color:var(--text-muted)">${p.email}</span>
            </td>
            <td><span class="tag-bubble violet" style="font-size:11px;">${p.equityShare}%</span></td>
            <td>${store.formatMoney(p.initialInvestment || 0)}</td>
            <td><strong style="color:var(--emerald-dark);">${store.formatMoney(dividend)}</strong></td>
            <td><span class="status-badge live">${p.status || 'Active'}</span></td>
            <td>
              <div class="action-row-btns">
                <button class="btn-icon-action" onclick="window.openEditPartnerModal('${p.id}')">
                  <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"/></svg>
                  Edit
                </button>
                <button class="btn-icon-action danger" onclick="window.confirmDeletePartner('${p.id}')">
                  <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
                  Delete
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }

    // 2. Admin Software Table (With Vector Icons & Full Editing)
    const swTbody = document.getElementById('admin-software-table-body');
    if (swTbody) {
      swTbody.innerHTML = store.data.softwareProducts.map(sw => `
        <tr>
          <td>
            <strong>${sw.name}</strong><br>
            <span style="font-size:11px; color:var(--text-muted)">${sw.category}</span>
          </td>
          <td>${sw.unitsSold} units</td>
          <td>${store.formatMoney(sw.unitPrice)}</td>
          <td>${store.formatMoney(sw.devCost)}</td>
          <td><strong style="color:var(--emerald-dark);">${store.formatMoney(sw.netProfit)}</strong></td>
          <td><span class="status-badge ${sw.status === 'Active' ? 'live' : 'scaling'}">${sw.status}</span></td>
          <td>
            <div class="action-row-btns">
              <button class="btn-icon-action" onclick="window.openSoftwareDetailsModal('${sw.id}')" title="Preview Product Dossier">
                <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                Dossier
              </button>
              <button class="btn-icon-action" onclick="window.openEditSoftwareModal('${sw.id}')">
                <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"/></svg>
                Edit
              </button>
              <button class="btn-icon-action danger" onclick="window.confirmDeleteSoftware('${sw.id}')">
                <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
                Delete
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    // 3. Admin SaaS Table (With Vector Icons & Full Editing)
    const saasTbody = document.getElementById('admin-saas-table-body');
    if (saasTbody) {
      saasTbody.innerHTML = store.data.saasProducts.map(s => `
        <tr>
          <td>
            <div class="admin-saas-identity">
              <div class="admin-saas-thumb ${s.logo ? 'has-logo' : ''}">${s.logo ? `<img src="${s.logo}" alt="${s.name} logo">` : s.name.substring(0, 2).toUpperCase()}</div>
              <div>
                <strong>${s.name}</strong><br>
                <span style="font-size:11px; color:var(--text-muted)">${s.tagline}</span>
              </div>
            </div>
          </td>
          <td><span class="status-badge ${s.status === 'live' ? 'live' : 'scaling'}">${s.status}</span></td>
          <td><strong style="color:var(--emerald-dark);">${store.formatMoney(s.mrr)}</strong>/mo</td>
          <td>${(s.activeUsers || 0).toLocaleString()}</td>
          <td>${s.uptime || '99.9%'}</td>
          <td>
            <div class="action-row-btns">
              <button class="btn-icon-action" onclick="window.openEditSaasModal('${s.id}')">
                <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"/></svg>
                Edit
              </button>
              <button class="btn-icon-action danger" onclick="window.confirmDeleteSaas('${s.id}')">
                <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
                Delete
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }
  }

  // --- Navigation & Tab Switching ---
  function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const panes = document.querySelectorAll('.tab-pane');

    const tabConfig = {
      'pane-overview': {
        title: 'Executive Growth Overview',
        sub: 'Real-time financial performance and portfolio indicators',
        actionLabel: null
      },
      'pane-software': {
        title: 'Software Commercial Lab',
        sub: 'Catalog of licensed architectures and revenue metrics',
        actionLabel: auth.isAdmin() ? '+ Onboard Software' : null,
        actionFn: () => window.openCreateSoftwareModal()
      },
      'pane-saas': {
        title: 'SaaS Platforms on Ground',
        sub: 'Active recurring revenue ecosystem and uptime telemetry',
        actionLabel: auth.isAdmin() ? '+ Deploy SaaS' : null,
        actionFn: () => window.openCreateSaasModal()
      },
      'pane-statement': {
        title: 'Dividend Ledger & Reconciliation',
        sub: 'Official equity returns, payouts, and printable statement',
        actionLabel: 'Print / Save PDF',
        actionFn: () => window.print()
      },
      'pane-pipeline': {
        title: 'Product Roadmap & Pipeline',
        sub: 'Upcoming software and SaaS initiatives across build stages',
        actionLabel: auth.isAdmin() ? '+ Add Initiative' : null,
        actionFn: () => window.openPipelineModal()
      },
      'pane-documents': {
        title: 'Investor Document Vault',
        sub: 'MOUs, share certificates, pitch decks, and quarterly reports',
        actionLabel: auth.isAdmin() ? '+ Add Document' : null,
        actionFn: () => window.openDocumentModal()
      },
      'pane-admin-partners': {
        title: 'Partner & Investor Directory',
        sub: 'Manage equity allocations, contacts, and investor credentials',
        actionLabel: '+ Onboard Partner',
        actionFn: () => window.openCreatePartnerModal()
      },
      'pane-admin-software': {
        title: 'Software Inventory Operations',
        sub: 'Edit commercial pricing, sales quantities, and costs',
        actionLabel: '+ New Software Product',
        actionFn: () => window.openCreateSoftwareModal()
      },
      'pane-admin-saas': {
        title: 'SaaS Fleet Operations',
        sub: 'Update subscription run-rates and operational states',
        actionLabel: '+ New SaaS Asset',
        actionFn: () => window.openCreateSaasModal()
      },
      'pane-admin-financials': {
        title: 'Company Global Financials',
        sub: 'Configure operational reserves and fiscal periods',
        actionLabel: 'Edit Parameters',
        actionFn: () => window.openFinancialsModal()
      },
      'pane-admin-blog': {
        title: 'Website Blog & Latest Updates',
        sub: 'Edit the 3 featured posts on / and all posts on /insights',
        actionLabel: '+ New Blog Post',
        actionFn: () => window.openBlogModal()
      }
    };

    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const targetId = item.getAttribute('data-pane');
        if (!targetId) return;

        navItems.forEach(n => n.classList.remove('active'));
        panes.forEach(p => p.classList.remove('active'));

        item.classList.add('active');
        const targetPane = document.getElementById(targetId);
        if (targetPane) targetPane.classList.add('active');

        // Update Topbar
        const cfg = tabConfig[targetId] || { title: 'Partners Terminal', sub: 'Lems Technologies' };
        pageTitle.textContent = cfg.title;
        pageSubtitle.textContent = cfg.sub;

        if (cfg.actionLabel && topActionBtn) {
          topActionBtn.style.display = 'inline-flex';
          topActionBtn.textContent = cfg.actionLabel;
          topActionBtn.onclick = cfg.actionFn || null;
        } else if (topActionBtn) {
          topActionBtn.style.display = 'none';
        }

        // Trigger chart resize if navigating back to overview or statement
        if (targetId === 'pane-overview' || targetId === 'pane-statement') {
          setTimeout(() => {
            const metrics = store.calculateMetrics();
            const user = auth.getCurrentUser();
            const liveUser = store.data.users.find(u => u.id === (user && user.id)) || user;
            renderCharts(metrics, liveUser);
          }, 50);
        }
      });
    });
  }

  // --- Event Listeners ---
  function setupEventListeners() {
    setupNavigation();

    // Login Form
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        loginAlert.className = 'form-alert';
        loginAlert.style.display = 'none';

        try {
          const user = await auth.login(emailInput.value, passwordInput.value);
          loginAlert.className = 'form-alert success';
          loginAlert.textContent = `Welcome back, ${user.name}!`;
          loginAlert.style.display = 'block';

          setTimeout(() => {
            checkAuthAndRender();
          }, 350);
        } catch (err) {
          loginAlert.className = 'form-alert error';
          loginAlert.textContent = err.message || 'Login failed.';
          loginAlert.style.display = 'block';
        }
      });
    }

    // Demo Chips
    document.querySelectorAll('.demo-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        emailInput.value = chip.getAttribute('data-email');
        passwordInput.value = chip.getAttribute('data-pass');
        loginForm.dispatchEvent(new Event('submit'));
      });
    });

    // Logout
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        auth.logout();
        checkAuthAndRender();
      });
    }

    // Currency Switcher (Instant re-render with active currency)
    if (currencySelect) {
      currencySelect.addEventListener('change', (e) => {
        store.setCurrency(e.target.value);
        renderAllPanes();
      });
    }

    // Timeframe selector buttons (1M, 2M, 3M, 5M, 1Y, DATE)
    const dateFlyout = document.getElementById('chart-custom-date-bar');
    const dateFromInput = document.getElementById('date-range-from');
    const dateToInput = document.getElementById('date-range-to');
    const btnApplyDates = document.getElementById('btn-apply-custom-dates');

    document.querySelectorAll('.timeframe-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const period = btn.getAttribute('data-period');
        if (period === 'DATE') {
          if (dateFlyout) {
            dateFlyout.style.display = dateFlyout.style.display === 'none' ? 'flex' : 'none';
          }
          return;
        }

        if (dateFlyout) dateFlyout.style.display = 'none';
        document.querySelectorAll('.timeframe-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        activeTimeframe = period;
        const metrics = store.calculateMetrics();
        const user = auth.getCurrentUser();
        const liveUser = store.data.users.find(u => u.id === (user && user.id)) || user;
        renderCharts(metrics, liveUser);
      });
    });

    if (btnApplyDates && dateFromInput && dateToInput) {
      btnApplyDates.addEventListener('click', () => {
        customDateRange.from = dateFromInput.value;
        customDateRange.to = dateToInput.value;
        activeTimeframe = 'DATE';

        document.querySelectorAll('.timeframe-btn').forEach(b => b.classList.remove('active'));
        const dateBtn = document.getElementById('toggle-custom-date-btn');
        if (dateBtn) dateBtn.classList.add('active');

        if (dateFlyout) dateFlyout.style.display = 'none';

        const metrics = store.calculateMetrics();
        const user = auth.getCurrentUser();
        const liveUser = store.data.users.find(u => u.id === (user && user.id)) || user;
        renderCharts(metrics, liveUser);
      });
    }

    // Projector Slider
    const projectorSlider = document.getElementById('projector-scale-slider');
    if (projectorSlider) {
      projectorSlider.addEventListener('input', () => {
        const user = auth.getCurrentUser();
        const liveUser = store.data.users.find(u => u.id === (user && user.id)) || user;
        const sharePct = (liveUser && liveUser.role === 'partner') ? (liveUser.equityShare || 0) : 100;
        updateGrowthProjector(sharePct);
      });
    }

    // Modal Close Triggers
    document.querySelectorAll('.btn-close-modal, .modal-cancel-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('active'));
      });
    });

    // Partner Form Submit (Create or Update)
    if (partnerForm) {
      partnerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        try {
          const name = document.getElementById('partner-name').value;
          const email = document.getElementById('partner-email').value;
          const password = document.getElementById('partner-password').value;
          const equityShare = document.getElementById('partner-share').value;
          const initialInvestment = document.getElementById('partner-investment').value;
          const contactPerson = document.getElementById('partner-contact').value;
          const status = document.getElementById('partner-status').value;

          if (activeEditPartnerId) {
            store.updatePartner(activeEditPartnerId, {
              name, email, password, equityShare, initialInvestment, contactPerson, status
            });
          } else {
            store.addPartner({
              name, email, password, equityShare, initialInvestment, contactPerson, status
            });
          }

          partnerModal.classList.remove('active');
          renderAllPanes();
          renderSidebarProfile();
        } catch (err) {
          alert(err.message);
        }
      });
    }

    // Software Form Submit (Create or Update with Dossier Specifications)
    if (softwareForm) {
      softwareForm.addEventListener('submit', (e) => {
        e.preventDefault();
        try {
          const name = document.getElementById('sw-name').value;
          const category = document.getElementById('sw-category').value;
          const unitPrice = document.getElementById('sw-price').value;
          const unitsSold = document.getElementById('sw-sold').value;
          const devCost = document.getElementById('sw-cost').value;
          const status = document.getElementById('sw-status').value;
          const releaseDate = document.getElementById('sw-release').value;

          const descEl = document.getElementById('sw-desc');
          const featuresEl = document.getElementById('sw-features-input');
          const techEl = document.getElementById('sw-tech-input');
          const targetEl = document.getElementById('sw-target-input');
          const casestudyEl = document.getElementById('sw-casestudy-input');

          const description = descEl ? descEl.value : '';
          const features = featuresEl ? featuresEl.value.split('\n').map(s => s.trim()).filter(Boolean) : [];
          const techStack = techEl ? techEl.value.split(',').map(s => s.trim()).filter(Boolean) : [];
          const targetAudience = targetEl ? targetEl.value : '';
          const caseStudyUrl = casestudyEl ? casestudyEl.value : '';

          const payload = {
            name, category, unitPrice, unitsSold, devCost, status, releaseDate,
            description, features, techStack, targetAudience, caseStudyUrl
          };

          if (activeEditSoftwareId) {
            store.updateSoftware(activeEditSoftwareId, payload);
          } else {
            store.addSoftware(payload);
          }

          softwareModal.classList.remove('active');
          renderAllPanes();
        } catch (err) {
          alert(err.message);
        }
      });
    }

    // SaaS Form Submit (Create or Update)
    if (saasForm) {
      saasForm.addEventListener('submit', (e) => {
        e.preventDefault();
        try {
          const name = document.getElementById('saas-name').value;
          const tagline = document.getElementById('saas-tagline').value;
          const status = document.getElementById('saas-status').value;
          const url = document.getElementById('saas-url').value;
          const mrr = document.getElementById('saas-mrr').value;
          const activeUsers = document.getElementById('saas-users').value;
          const uptime = document.getElementById('saas-uptime').value;
          const growthRate = document.getElementById('saas-growth').value;
          const logo = (document.getElementById('saas-logo-data')?.value || document.getElementById('saas-logo-url')?.value || '').trim();

          if (activeEditSaasId) {
            store.updateSaas(activeEditSaasId, {
              name, tagline, status, url, mrr, activeUsers, uptime, growthRate, logo
            });
          } else {
            store.addSaas({
              name, tagline, status, url, mrr, activeUsers, uptime, growthRate, logo
            });
          }

          saasModal.classList.remove('active');
          renderAllPanes();
        } catch (err) {
          alert(err.message);
        }
      });
    }

    // Financials Form Submit
    if (financialsForm) {
      financialsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        try {
          const reserve = document.getElementById('fin-reserve').value;
          const period = document.getElementById('fin-period').value;

          store.updateFinancials({
            retainedEarningsPercentage: reserve,
            fiscalPeriod: period
          });

          financialsModal.classList.remove('active');
          renderAllPanes();
        } catch (err) {
          alert(err.message);
        }
      });
    }

    // Announcement Form Submit (Create or Update)
    if (announcementForm) {
      announcementForm.addEventListener('submit', (e) => {
        e.preventDefault();
        try {
          const title = document.getElementById('ann-title').value;
          const body = document.getElementById('ann-body').value;
          const category = document.getElementById('ann-category').value;
          const isPinned = Boolean(document.getElementById('ann-pinned')?.checked);

          if (activeEditAnnId) {
            store.updateAnnouncement(activeEditAnnId, { title, body, category, isPinned });
            activeEditAnnId = null;
          } else {
            store.addAnnouncement({ title, body, category, isPinned });
          }
          announcementModal.classList.remove('active');
          announcementForm.reset();
          renderAllPanes();
        } catch (err) {
          alert(err.message);
        }
      });
    }

    // Custom FX Rates Form Submit (Admin)
    const fxForm = document.getElementById('fx-rates-form');
    if (fxForm) {
      fxForm.addEventListener('submit', (e) => {
        e.preventDefault();
        store.updateExchangeRates({
          NGN: document.getElementById('fx-ngn').value,
          EUR: document.getElementById('fx-eur').value,
          GBP: document.getElementById('fx-gbp').value
        });
        renderAllPanes();
        alert('Exchange rates updated.');
      });
    }

    // Payout Form Submit (Admin)
    const payoutForm = document.getElementById('payout-form');
    if (payoutForm) {
      payoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        store.addPayout({
          partnerId: document.getElementById('pay-partner').value,
          amount: document.getElementById('pay-amount').value,
          date: document.getElementById('pay-date').value,
          reference: document.getElementById('pay-ref').value,
          status: document.getElementById('pay-status').value,
          note: document.getElementById('pay-note').value
        });
        document.getElementById('payout-modal')?.classList.remove('active');
        payoutForm.reset();
        renderAllPanes();
      });
    }

    // Document Vault Form Submit (Admin — supports File Upload via Firebase Storage or Data URL)
    const docFileInput = document.getElementById('doc-file');
    const docFileNameEl = document.getElementById('doc-file-name');
    const docFileClearBtn = document.getElementById('doc-file-clear');
    const docFileDataInput = document.getElementById('doc-file-data');
    let pendingDocFile = null;

    if (docFileInput) {
      docFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const isLiveStorage = Boolean(window.LemsConfig && window.LemsConfig.isLive && window.LemsConfig.storage);
        if (!isLiveStorage && file.size > 2 * 1024 * 1024) {
          alert('In local demo mode, please choose a file under 2 MB (or connect Firebase Storage for large files).');
          e.target.value = '';
          return;
        }
        pendingDocFile = file;
        if (docFileNameEl) docFileNameEl.textContent = `${file.name} (${(file.size / 1024).toFixed(0)} KB)`;
        if (docFileClearBtn) docFileClearBtn.style.display = 'inline-flex';
        if (!isLiveStorage) {
          const reader = new FileReader();
          reader.onload = () => {
            if (docFileDataInput) docFileDataInput.value = String(reader.result || '');
          };
          reader.readAsDataURL(file);
        }
      });
    }

    if (docFileClearBtn) {
      docFileClearBtn.addEventListener('click', () => {
        pendingDocFile = null;
        if (docFileInput) docFileInput.value = '';
        if (docFileDataInput) docFileDataInput.value = '';
        if (docFileNameEl) docFileNameEl.textContent = 'No file selected';
        docFileClearBtn.style.display = 'none';
      });
    }

    const docForm = document.getElementById('document-form');
    if (docForm) {
      docForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        let url = (document.getElementById('doc-url').value || '').trim();
        let fileName = pendingDocFile ? pendingDocFile.name : '';

        // Upload to Firebase Storage when live
        if (pendingDocFile && window.LemsConfig && window.LemsConfig.isLive && window.LemsConfig.storage) {
          try {
            const ref = window.LemsConfig.storage.ref(`documents/${Date.now()}_${pendingDocFile.name}`);
            await ref.put(pendingDocFile);
            url = await ref.getDownloadURL();
          } catch (err) {
            alert('Upload failed: ' + err.message);
            return;
          }
        } else if (docFileDataInput && docFileDataInput.value) {
          url = docFileDataInput.value;
        }

        if (!url) {
          alert('Please upload a file or enter an external document link URL.');
          return;
        }

        const payload = {
          title: document.getElementById('doc-title').value,
          category: document.getElementById('doc-category').value,
          date: document.getElementById('doc-date').value,
          url,
          fileName,
          summary: document.getElementById('doc-summary').value
        };
        if (activeEditDocId) {
          store.updateDocument(activeEditDocId, payload);
          activeEditDocId = null;
        } else {
          store.addDocument(payload);
        }
        pendingDocFile = null;
        document.getElementById('document-modal')?.classList.remove('active');
        docForm.reset();
        if (docFileDataInput) docFileDataInput.value = '';
        if (docFileNameEl) docFileNameEl.textContent = 'No file selected';
        if (docFileClearBtn) docFileClearBtn.style.display = 'none';
        renderAllPanes();
      });
    }

    // Blog Cover Image Upload / Preview
    const blogImgFile = document.getElementById('blog-image-file');
    const blogImgUrl = document.getElementById('blog-image-url');
    const blogImgClear = document.getElementById('blog-image-clear');
    const blogImgData = document.getElementById('blog-image-data');
    let pendingBlogFile = null;

    const setBlogImgPreview = (src) => {
      const box = document.getElementById('blog-image-preview');
      if (blogImgData) blogImgData.value = src || '';
      const displaySrc = src && !src.startsWith('http') && !src.startsWith('data:') ? `../${src.replace(/^\/+/, '')}` : src;
      if (box) box.innerHTML = src ? `<img src="${displaySrc}" alt="Cover preview">` : '<span>Img</span>';
      if (blogImgClear) blogImgClear.style.display = src ? 'inline-flex' : 'none';
    };
    window.__setBlogImgPreview = setBlogImgPreview;

    if (blogImgFile) {
      blogImgFile.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const isLiveStorage = Boolean(window.LemsConfig && window.LemsConfig.isLive && window.LemsConfig.storage);
        if (!isLiveStorage && file.size > 1.5 * 1024 * 1024) {
          alert('In local mode, please choose a cover image under 1.5 MB.');
          e.target.value = '';
          return;
        }
        pendingBlogFile = file;
        const reader = new FileReader();
        reader.onload = () => {
          if (blogImgUrl) blogImgUrl.value = '';
          setBlogImgPreview(String(reader.result || ''));
        };
        reader.readAsDataURL(file);
      });
    }
    if (blogImgUrl) {
      blogImgUrl.addEventListener('input', () => setBlogImgPreview(blogImgUrl.value.trim()));
    }
    if (blogImgClear) {
      blogImgClear.addEventListener('click', () => {
        pendingBlogFile = null;
        if (blogImgFile) blogImgFile.value = '';
        if (blogImgUrl) blogImgUrl.value = '';
        setBlogImgPreview('');
      });
    }

    // Blog CMS Form Submit (Admin -> syncs to / and /insights)
    const blogForm = document.getElementById('blog-form');
    if (blogForm) {
      blogForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        let image = (blogImgData?.value || blogImgUrl?.value || 'images/site/news-1.jpg').trim();

        if (pendingBlogFile && window.LemsConfig && window.LemsConfig.isLive && window.LemsConfig.storage) {
          try {
            const ref = window.LemsConfig.storage.ref(`blog/${Date.now()}_${pendingBlogFile.name}`);
            await ref.put(pendingBlogFile);
            image = await ref.getDownloadURL();
          } catch (err) {
            alert('Cover upload failed: ' + err.message);
            return;
          }
        }

        const payload = {
          title: document.getElementById('blog-title').value,
          category: document.getElementById('blog-category').value,
          dateLabel: document.getElementById('blog-date').value,
          excerpt: document.getElementById('blog-excerpt').value,
          image,
          linkLabel: document.getElementById('blog-link-label').value || 'Read more →',
          linkUrl: document.getElementById('blog-link-url').value || '/contact',
          published: Boolean(document.getElementById('blog-published')?.checked),
          featured: Boolean(document.getElementById('blog-featured')?.checked)
        };
        if (activeEditBlogId) {
          store.updateBlogPost(activeEditBlogId, payload);
          activeEditBlogId = null;
        } else {
          store.addBlogPost(payload);
        }
        pendingBlogFile = null;
        document.getElementById('blog-modal')?.classList.remove('active');
        blogForm.reset();
        setBlogImgPreview('');
        renderAllPanes();
      });
    }

    // Pipeline Form Submit (Admin)
    const pipeForm = document.getElementById('pipeline-form');
    if (pipeForm) {
      pipeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const payload = {
          name: document.getElementById('pipe-name').value,
          category: document.getElementById('pipe-category').value,
          stage: document.getElementById('pipe-stage').value,
          targetLaunch: document.getElementById('pipe-launch').value,
          estMonthlyRevenue: document.getElementById('pipe-rev').value,
          summary: document.getElementById('pipe-summary').value
        };
        if (activeEditPipeId) {
          store.updatePipelineItem(activeEditPipeId, payload);
          activeEditPipeId = null;
        } else {
          store.addPipelineItem(payload);
        }
        document.getElementById('pipeline-modal')?.classList.remove('active');
        pipeForm.reset();
        renderAllPanes();
      });
    }
  }

  // --- New Renderers: Payout History, Cap Table, Pipeline, Documents, Audit Log, FX ---
  let activeEditAnnId = null;
  let activeEditDocId = null;
  let activeEditPipeId = null;
  let activeEditBlogId = null;

  function renderAdminBlogPane() {
    const grid = document.getElementById('admin-blog-grid');
    if (!grid) return;
    const posts = store.data.blogPosts || [];
    if (posts.length === 0) {
      grid.innerHTML = `<div style="color:var(--ink-3); padding:2rem; text-align:center;">No blog posts yet. Click "+ New Blog Post" to publish.</div>`;
      return;
    }
    grid.innerHTML = posts.map(p => {
      const imgSrc = p.image && !p.image.startsWith('http') && !p.image.startsWith('data:') ? `../${p.image.replace(/^\/+/, '')}` : p.image;
      return `
        <div class="doc-card" style="padding:0; overflow:hidden;">
          <div style="height:140px; background:var(--surface); overflow:hidden;">
            ${imgSrc ? `<img src="${imgSrc}" alt="${p.title}" style="width:100%; height:100%; object-fit:cover; display:block;">` : ''}
          </div>
          <div style="padding:1.15rem; display:flex; flex-direction:column; gap:0.55rem; flex:1;">
            <div class="doc-card__head">
              <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                <span class="tag-bubble cobalt">${p.category}</span>
                ${p.featured ? `<span class="tag-bubble emerald">Homepage</span>` : ''}
                ${!p.published ? `<span class="tag-bubble" style="background:var(--surface); color:var(--ink-3);">Draft</span>` : ''}
              </div>
              <span style="font-size:0.74rem; color:var(--ink-3);">${p.dateLabel}</span>
            </div>
            <h3 class="doc-card__title" style="margin-top:0.2rem;">${p.title}</h3>
            <p class="doc-card__desc">${p.excerpt || ''}</p>
            <div class="doc-card__foot" style="margin-top:auto;">
              <a href="${p.linkUrl || '#'}" target="_blank" rel="noopener" style="font-size:0.76rem; font-weight:600; color:var(--blue);">${p.linkLabel || 'Read →'}</a>
              <div class="action-row-btns">
                <button type="button" class="btn-icon-action" onclick="window.openBlogModal('${p.id}')">Edit</button>
                <button type="button" class="btn-icon-action danger" onclick="window.deleteBlogPost('${p.id}')">Delete</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderPayoutHistory(metrics, user) {
    const isAdmin = auth.isAdmin();
    const logBtn = document.getElementById('ledger-log-payout-btn');
    if (logBtn) logBtn.style.display = isAdmin ? 'inline-flex' : 'none';

    const allPayouts = store.data.payouts || [];
    const list = isAdmin ? allPayouts : allPayouts.filter(p => p.partnerId === (user && user.id));

    const paidTotal = list.filter(p => p.status === 'Paid').reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const accruedTotal = isAdmin ? metrics.netDisbursableProfit : metrics.partnerAccruedDividend;
    const pendingTotal = Math.max(0, accruedTotal - paidTotal);

    const accEl = document.getElementById('payout-sum-accrued');
    const paidEl = document.getElementById('payout-sum-paid');
    const pendEl = document.getElementById('payout-sum-pending');
    if (accEl) accEl.textContent = store.formatMoney(accruedTotal);
    if (paidEl) paidEl.textContent = store.formatMoney(paidTotal);
    if (pendEl) pendEl.textContent = store.formatMoney(pendingTotal);

    const tbody = document.getElementById('payout-history-tbody');
    if (!tbody) return;
    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--ink-3); padding:1.5rem;">No payout records logged yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = list.map(p => `
      <tr>
        <td>${p.date || '-'}</td>
        <td><strong>${p.partnerName || 'Partner'}</strong></td>
        <td style="font-variant-numeric:tabular-nums;">${p.reference || '-'}</td>
        <td><strong>${store.formatMoney(p.amount)}</strong></td>
        <td><span class="status-badge ${p.status === 'Paid' ? 'live' : 'beta'}">${p.status}</span></td>
        <td>${p.note || '-'}</td>
        <td class="no-print">${isAdmin ? `<button type="button" class="btn-icon-action danger" onclick="window.deletePayout('${p.id}')">Delete</button>` : '—'}</td>
      </tr>
    `).join('');
  }

  function renderCapTable() {
    const el = document.getElementById('cap-table-container');
    if (!el) return;
    const partners = (store.data.users || []).filter(u => u.role === 'partner');
    const palette = ['#0076ff', '#000b39', '#10d07f', '#0f017a', '#d97706', '#64748b'];
    const totalAllocated = partners.reduce((s, p) => s + (Number(p.equityShare) || 0), 0);
    const companyRetained = Math.max(0, 100 - totalAllocated);
    const over = totalAllocated > 100;

    el.innerHTML = `
      <div class="cap-table-head">
        <div>
          <strong style="font-family:var(--font-display); font-size:0.98rem;">Cap Table Allocation</strong>
          <div style="font-size:0.78rem; color:${over ? 'var(--rose)' : 'var(--ink-3)'};">
            ${over ? `Warning: total partner equity is ${totalAllocated.toFixed(1)}% (exceeds 100%).` : `${totalAllocated.toFixed(1)}% allocated to ${partners.length} partner(s) · ${companyRetained.toFixed(1)}% retained by Lems Technologies`}
          </div>
        </div>
        <span class="tag-bubble ${over ? '' : 'emerald'}" style="${over ? 'background:var(--rose-soft); color:var(--rose);' : ''}">${totalAllocated.toFixed(1)}% / 100%</span>
      </div>
      <div class="cap-bar-track">
        ${partners.map((p, i) => `<div class="cap-bar-seg" style="width:${Math.min(100, (Number(p.equityShare) || 0))}%; background:${palette[i % palette.length]};" title="${p.name}: ${p.equityShare}%"></div>`).join('')}
        ${companyRetained > 0 ? `<div class="cap-bar-seg" style="width:${companyRetained}%; background:#d9dadf;" title="Lems Retained: ${companyRetained.toFixed(1)}%"></div>` : ''}
      </div>
      <div class="cap-legend">
        ${partners.map((p, i) => `<span class="cap-legend-item"><i class="cap-swatch" style="background:${palette[i % palette.length]};"></i>${p.name} <strong>${p.equityShare}%</strong></span>`).join('')}
        <span class="cap-legend-item"><i class="cap-swatch" style="background:#d9dadf;"></i>Company Retained <strong>${companyRetained.toFixed(1)}%</strong></span>
      </div>
    `;
  }

  function renderPipelinePane() {
    const board = document.getElementById('pipeline-board-container');
    const addBtn = document.getElementById('pipeline-add-btn');
    const isAdmin = auth.isAdmin();
    if (addBtn) addBtn.style.display = isAdmin ? 'inline-flex' : 'none';
    if (!board) return;

    const stages = ['Discovery', 'In Build', 'Beta', 'Launching'];
    const items = store.data.pipeline || [];

    board.innerHTML = stages.map(stage => {
      const stageItems = items.filter(i => i.stage === stage);
      return `
        <div class="pipeline-col">
          <div class="pipeline-col__head">
            <span class="pipeline-col__title">${stage}</span>
            <span class="pipeline-col__count">${stageItems.length}</span>
          </div>
          ${stageItems.length === 0 ? `<div class="pipeline-empty">No initiatives in ${stage}.</div>` : stageItems.map(item => `
            <div class="pipeline-card">
              <div>
                <div class="pipeline-card__cat">${item.category}</div>
                <div class="pipeline-card__name">${item.name}</div>
              </div>
              <p class="pipeline-card__desc">${item.summary || ''}</p>
              <div class="pipeline-card__meta">
                <span>Target: <strong>${item.targetLaunch}</strong></span>
                <span style="color:var(--mint-dark); font-weight:600;">${store.formatMoney(item.estMonthlyRevenue)}/mo</span>
              </div>
              ${isAdmin ? `
                <div class="action-row-btns" style="margin-top:0.25rem;">
                  <button type="button" class="btn-icon-action" onclick="window.openPipelineModal('${item.id}')">Edit</button>
                  <button type="button" class="btn-icon-action danger" onclick="window.deletePipelineItem('${item.id}')">Delete</button>
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      `;
    }).join('');
  }

  function renderDocumentsPane() {
    const grid = document.getElementById('documents-grid-container');
    const addBtn = document.getElementById('document-add-btn');
    const isAdmin = auth.isAdmin();
    if (addBtn) addBtn.style.display = isAdmin ? 'inline-flex' : 'none';
    if (!grid) return;

    const docs = store.data.documents || [];
    if (docs.length === 0) {
      grid.innerHTML = `<div style="color:var(--ink-3); padding:2rem; text-align:center;">No documents uploaded yet.</div>`;
      return;
    }

    grid.innerHTML = docs.map(d => `
      <div class="doc-card">
        <div>
          <div class="doc-card__head">
            <span class="tag-bubble cobalt">${d.category}</span>
            <span style="font-size:0.74rem; color:var(--ink-3);">${d.date || ''}</span>
          </div>
          <h3 class="doc-card__title">${d.title}</h3>
          <p class="doc-card__desc">${d.summary || ''}</p>
        </div>
        <div class="doc-card__foot">
          <a href="${d.url || '#'}" ${d.url && d.url.startsWith('data:') ? `download="${d.fileName || d.title}"` : 'target="_blank" rel="noopener"'} class="btn-action-secondary" style="padding:0.38rem 0.8rem; font-size:0.76rem; text-decoration:none;">
            ${d.url && d.url.startsWith('data:') ? 'Download File ↓' : 'Open Document ↗'}
          </a>
          ${isAdmin ? `
            <div class="action-row-btns">
              <button type="button" class="btn-icon-action" onclick="window.openDocumentModal('${d.id}')">Edit</button>
              <button type="button" class="btn-icon-action danger" onclick="window.deleteDocument('${d.id}')">Delete</button>
            </div>
          ` : ''}
        </div>
      </div>
    `).join('');
  }

  function renderAuditLog() {
    const box = document.getElementById('audit-log-container');
    if (!box) return;
    const logs = store.data.auditLog || [];
    if (logs.length === 0) {
      box.innerHTML = `<div style="color:var(--ink-3); font-size:0.84rem;">No activity recorded yet.</div>`;
      return;
    }
    box.innerHTML = logs.map(l => {
      const dt = new Date(l.timestamp);
      const timeStr = isNaN(dt.getTime()) ? '' : dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' + dt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      return `
        <div class="audit-item">
          <div>
            <div class="audit-item__text">${l.action}</div>
            <div style="font-size:0.72rem; color:var(--ink-3);">by ${l.actor || 'Admin'}</div>
          </div>
          <span class="audit-item__meta">${timeStr}</span>
        </div>
      `;
    }).join('');
  }

  function populateFxForm() {
    const ngn = document.getElementById('fx-ngn');
    const eur = document.getElementById('fx-eur');
    const gbp = document.getElementById('fx-gbp');
    if (ngn && store.data.currencies?.NGN) ngn.value = store.data.currencies.NGN.rate;
    if (eur && store.data.currencies?.EUR) eur.value = store.data.currencies.EUR.rate;
    if (gbp && store.data.currencies?.GBP) gbp.value = store.data.currencies.GBP.rate;
  }

  // --- Global Window Helpers for Modal Triggers ---

  // Partners
  window.openCreatePartnerModal = function () {
    activeEditPartnerId = null;
    document.getElementById('partner-modal-title').textContent = 'Onboard New Partner';
    partnerForm.reset();
    document.getElementById('partner-password').value = 'partner123';
    document.getElementById('partner-status').value = 'Active';
    partnerModal.classList.add('active');
  };

  window.openEditPartnerModal = function (partnerId) {
    const partner = store.data.users.find(u => u.id === partnerId);
    if (!partner) return;

    activeEditPartnerId = partnerId;
    document.getElementById('partner-modal-title').textContent = `Edit Partner: ${partner.name}`;
    document.getElementById('partner-name').value = partner.name || '';
    document.getElementById('partner-email').value = partner.email || '';
    document.getElementById('partner-password').value = partner.password || '';
    document.getElementById('partner-share').value = partner.equityShare || 0;
    document.getElementById('partner-investment').value = partner.initialInvestment || 0;
    document.getElementById('partner-contact').value = partner.contactPerson || '';
    document.getElementById('partner-status').value = partner.status || 'Active';

    partnerModal.classList.add('active');
  };

  window.confirmDeletePartner = function (partnerId) {
    if (confirm('Are you sure you want to completely delete this partner account?')) {
      try {
        store.deletePartner(partnerId);
        renderAllPanes();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  // Software
  window.openCreateSoftwareModal = function () {
    activeEditSoftwareId = null;
    document.getElementById('sw-modal-title').textContent = 'Onboard New Software';
    softwareForm.reset();
    document.getElementById('sw-status').value = 'Active';
    document.getElementById('sw-release').value = new Date().toISOString().substring(0, 7);

    const descEl = document.getElementById('sw-desc');
    const featuresEl = document.getElementById('sw-features-input');
    const techEl = document.getElementById('sw-tech-input');
    const targetEl = document.getElementById('sw-target-input');
    const casestudyEl = document.getElementById('sw-casestudy-input');

    if (descEl) descEl.value = '';
    if (featuresEl) featuresEl.value = '';
    if (techEl) techEl.value = '';
    if (targetEl) targetEl.value = '';
    if (casestudyEl) casestudyEl.value = '';

    softwareModal.classList.add('active');
  };

  window.openEditSoftwareModal = function (swId) {
    const sw = store.data.softwareProducts.find(s => s.id === swId);
    if (!sw) return;

    activeEditSoftwareId = swId;
    document.getElementById('sw-modal-title').textContent = `Edit Software: ${sw.name}`;
    document.getElementById('sw-name').value = sw.name || '';
    document.getElementById('sw-category').value = sw.category || '';
    document.getElementById('sw-price').value = sw.unitPrice || 0;
    document.getElementById('sw-sold').value = sw.unitsSold || 0;
    document.getElementById('sw-cost').value = sw.devCost || 0;
    document.getElementById('sw-status').value = sw.status || 'Active';
    document.getElementById('sw-release').value = sw.releaseDate || '';

    const descEl = document.getElementById('sw-desc');
    const featuresEl = document.getElementById('sw-features-input');
    const techEl = document.getElementById('sw-tech-input');
    const targetEl = document.getElementById('sw-target-input');
    const casestudyEl = document.getElementById('sw-casestudy-input');

    if (descEl) descEl.value = sw.description || '';
    if (featuresEl) featuresEl.value = Array.isArray(sw.features) ? sw.features.join('\n') : (sw.features || '');
    if (techEl) techEl.value = Array.isArray(sw.techStack) ? sw.techStack.join(', ') : (sw.techStack || '');
    if (targetEl) targetEl.value = sw.targetAudience || '';
    if (casestudyEl) casestudyEl.value = sw.caseStudyUrl || '';

    softwareModal.classList.add('active');
  };

  // Software Details Dossier Modal (For Investors & Partners)
  window.openSoftwareDetailsModal = function (swId) {
    const sw = store.data.softwareProducts.find(s => s.id === swId);
    if (!sw) return;

    const modal = document.getElementById('software-details-modal');
    if (!modal) return;

    // Header Meta
    const nameEl = document.getElementById('det-sw-name');
    const statusEl = document.getElementById('det-sw-status');
    const catEl = document.getElementById('det-sw-category');
    const relEl = document.getElementById('det-sw-release');

    if (nameEl) nameEl.textContent = sw.name;
    if (statusEl) {
      statusEl.textContent = sw.status || 'Active';
      statusEl.className = `status-badge ${sw.status === 'Active' ? 'live' : 'scaling'}`;
    }
    if (catEl) catEl.textContent = sw.category || 'Enterprise Software';
    if (relEl) relEl.textContent = sw.releaseDate || '2024';

    // Overview & Target Market
    const descEl = document.getElementById('det-sw-desc');
    if (descEl) {
      descEl.textContent = sw.description || 'Enterprise-grade software proprietary IP designed by Lems Technologies to automate organizational workloads and capture market share.';
    }

    const targetEl = document.getElementById('det-sw-target');
    if (targetEl) {
      targetEl.textContent = sw.targetAudience || 'Corporate organizations, logistics hubs, enterprise operations, and regional business networks.';
    }

    // Core Capabilities (with SVG checkmark bullets)
    const featEl = document.getElementById('det-sw-features');
    if (featEl) {
      const defaultFeats = [
        'Proprietary high-throughput architecture engineered for 99.9% uptime SLA',
        'End-to-end auditability and cryptographically secured tenant segregation',
        'Seamless bidirectional integration via REST and real-time streaming sockets',
        'Automated telemetry, failover protection, and predictive diagnostics'
      ];
      const feats = (sw.features && sw.features.length > 0) ? sw.features : defaultFeats;
      featEl.innerHTML = feats.map(f => `
        <div class="detail-feature-item">
          <svg class="check-icon" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>
          <div class="text">${f}</div>
        </div>
      `).join('');
    }

    // Technology Stack (Pills)
    const techEl = document.getElementById('det-sw-tech');
    if (techEl) {
      const defaultTech = ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'AWS'];
      const stack = (sw.techStack && sw.techStack.length > 0) ? sw.techStack : defaultTech;
      techEl.innerHTML = stack.map(t => `<span class="tech-tag-pill">${t}</span>`).join('');
    }

    // Commercial Performance Matrix
    const priceEl = document.getElementById('det-sw-price');
    const soldEl = document.getElementById('det-sw-sold');
    const grossEl = document.getElementById('det-sw-gross');
    const costEl = document.getElementById('det-sw-cost');
    const profitEl = document.getElementById('det-sw-profit');
    const marginEl = document.getElementById('det-sw-margin');

    const grossRev = (sw.unitPrice || 0) * (sw.unitsSold || 0);
    const netProf = sw.netProfit !== undefined ? sw.netProfit : Math.max(0, grossRev - (sw.devCost || 0));
    const margin = grossRev > 0 ? Math.round((netProf / grossRev) * 100) : 0;

    if (priceEl) priceEl.textContent = store.formatMoney(sw.unitPrice || 0);
    if (soldEl) soldEl.textContent = `${(sw.unitsSold || 0).toLocaleString()} licenses`;
    if (grossEl) grossEl.textContent = store.formatMoney(grossRev);
    if (costEl) costEl.textContent = store.formatMoney(sw.devCost || 0);
    if (profitEl) profitEl.textContent = store.formatMoney(netProf);
    if (marginEl) marginEl.textContent = `${margin}%`;

    // Case Study Link
    const linkEl = document.getElementById('det-sw-link');
    if (linkEl) {
      if (sw.caseStudyUrl) {
        linkEl.href = sw.caseStudyUrl;
        linkEl.style.display = 'inline-flex';
      } else {
        linkEl.style.display = 'none';
      }
    }

    // Admin Edit Button
    const editBtn = document.getElementById('det-sw-admin-edit-btn');
    if (editBtn) {
      if (auth.isAdmin()) {
        editBtn.style.display = 'inline-flex';
        editBtn.onclick = () => {
          modal.classList.remove('active');
          window.openEditSoftwareModal(sw.id);
        };
      } else {
        editBtn.style.display = 'none';
      }
    }

    modal.classList.add('active');
  };

  window.confirmDeleteSoftware = function (swId) {
    if (confirm('Are you sure you want to remove this software product?')) {
      store.deleteSoftware(swId);
      renderAllPanes();
    }
  };

  // SaaS Logo Preview & Upload Handler
  const setSaasLogoPreview = (src) => {
    const preview = document.getElementById('saas-logo-preview');
    const clearBtn = document.getElementById('saas-logo-clear');
    const dataInput = document.getElementById('saas-logo-data');
    if (dataInput) dataInput.value = src || '';
    if (preview) {
      preview.innerHTML = src
        ? `<img src="${src}" alt="Platform logo preview">`
        : '<span>Logo</span>';
    }
    if (clearBtn) clearBtn.style.display = src ? 'inline-flex' : 'none';
  };

  const saasLogoFile = document.getElementById('saas-logo-file');
  const saasLogoUrl = document.getElementById('saas-logo-url');
  const saasLogoClear = document.getElementById('saas-logo-clear');

  if (saasLogoFile) {
    saasLogoFile.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        alert('Please choose a logo image smaller than 2 MB.');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (saasLogoUrl) saasLogoUrl.value = '';
        setSaasLogoPreview(String(reader.result || ''));
      };
      reader.readAsDataURL(file);
    });
  }

  if (saasLogoUrl) {
    saasLogoUrl.addEventListener('input', () => {
      const val = saasLogoUrl.value.trim();
      setSaasLogoPreview(val);
    });
  }

  if (saasLogoClear) {
    saasLogoClear.addEventListener('click', () => {
      if (saasLogoFile) saasLogoFile.value = '';
      if (saasLogoUrl) saasLogoUrl.value = '';
      setSaasLogoPreview('');
    });
  }

  // SaaS
  window.openCreateSaasModal = function () {
    activeEditSaasId = null;
    document.getElementById('saas-modal-title').textContent = 'Deploy SaaS Asset';
    saasForm.reset();
    document.getElementById('saas-status').value = 'live';
    document.getElementById('saas-uptime').value = '99.98% uptime';
    document.getElementById('saas-growth').value = '+15% MoM';
    if (saasLogoFile) saasLogoFile.value = '';
    if (saasLogoUrl) saasLogoUrl.value = '';
    setSaasLogoPreview('');
    saasModal.classList.add('active');
  };

  window.openEditSaasModal = function (saasId) {
    const saas = store.data.saasProducts.find(s => s.id === saasId);
    if (!saas) return;

    activeEditSaasId = saasId;
    document.getElementById('saas-modal-title').textContent = `Edit SaaS: ${saas.name}`;
    document.getElementById('saas-name').value = saas.name || '';
    document.getElementById('saas-tagline').value = saas.tagline || '';
    document.getElementById('saas-status').value = saas.status || 'live';
    document.getElementById('saas-url').value = saas.url || '';
    document.getElementById('saas-mrr').value = saas.mrr || 0;
    document.getElementById('saas-users').value = saas.activeUsers || 0;
    document.getElementById('saas-uptime').value = saas.uptime || '';
    document.getElementById('saas-growth').value = saas.growthRate || '';
    if (saasLogoFile) saasLogoFile.value = '';
    const existingLogo = saas.logo || '';
    if (saasLogoUrl) saasLogoUrl.value = existingLogo.startsWith('data:') ? '' : existingLogo;
    setSaasLogoPreview(existingLogo);

    saasModal.classList.add('active');
  };

  window.confirmDeleteSaas = function (saasId) {
    if (confirm('Are you sure you want to remove this SaaS platform?')) {
      store.deleteSaas(saasId);
      renderAllPanes();
    }
  };

  // Financials
  window.openFinancialsModal = function () {
    document.getElementById('fin-reserve').value = store.data.financials.retainedEarningsPercentage || 15;
    document.getElementById('fin-period').value = store.data.financials.fiscalPeriod || 'Q4 2026';
    financialsModal.classList.add('active');
  };

  window.openAnnouncementModal = function () {
    activeEditAnnId = null;
    const titleEl = document.getElementById('ann-modal-title');
    if (titleEl) titleEl.textContent = 'Post Executive Bulletin';
    announcementForm.reset();
    const pinEl = document.getElementById('ann-pinned');
    if (pinEl) pinEl.checked = false;
    announcementModal.classList.add('active');
  };

  window.openEditAnnouncementModal = function (id) {
    const ann = (store.data.announcements || []).find(a => a.id === id);
    if (!ann) return;
    activeEditAnnId = id;
    const titleEl = document.getElementById('ann-modal-title');
    if (titleEl) titleEl.textContent = 'Edit Executive Bulletin';
    document.getElementById('ann-title').value = ann.title || '';
    document.getElementById('ann-category').value = ann.category || 'FINANCIAL MILESTONE';
    document.getElementById('ann-body').value = ann.body || '';
    const pinEl = document.getElementById('ann-pinned');
    if (pinEl) pinEl.checked = Boolean(ann.isPinned);
    announcementModal.classList.add('active');
  };

  window.togglePinAnnouncement = function (id) {
    store.togglePinAnnouncement(id);
    renderAllPanes();
  };

  window.deleteAnnouncement = function (id) {
    if (confirm('Delete this executive bulletin?')) {
      store.deleteAnnouncement(id);
      renderAllPanes();
    }
  };

  window.openPayoutModal = function () {
    const modal = document.getElementById('payout-modal');
    const select = document.getElementById('pay-partner');
    const dateInput = document.getElementById('pay-date');
    if (select) {
      const partners = (store.data.users || []).filter(u => u.role === 'partner');
      select.innerHTML = partners.map(p => `<option value="${p.id}">${p.name} (${p.equityShare}%)</option>`).join('');
    }
    if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);
    if (modal) modal.classList.add('active');
  };

  window.deletePayout = function (id) {
    if (confirm('Remove this payout record?')) {
      store.deletePayout(id);
      renderAllPanes();
    }
  };

  window.openDocumentModal = function (id) {
    const modal = document.getElementById('document-modal');
    const form = document.getElementById('document-form');
    const titleEl = document.getElementById('doc-modal-title');
    if (!modal || !form) return;
    if (id) {
      const doc = (store.data.documents || []).find(d => d.id === id);
      if (!doc) return;
      activeEditDocId = id;
      if (titleEl) titleEl.textContent = 'Edit Document';
      document.getElementById('doc-title').value = doc.title || '';
      document.getElementById('doc-category').value = doc.category || 'Quarterly Report';
      document.getElementById('doc-date').value = doc.date || '';
      document.getElementById('doc-url').value = doc.url || '';
      document.getElementById('doc-summary').value = doc.summary || '';
    } else {
      activeEditDocId = null;
      if (titleEl) titleEl.textContent = 'Add Investor Document';
      form.reset();
      document.getElementById('doc-date').value = new Date().toISOString().slice(0, 10);
    }
    modal.classList.add('active');
  };

  window.deleteDocument = function (id) {
    if (confirm('Delete this document from the vault?')) {
      store.deleteDocument(id);
      renderAllPanes();
    }
  };

  window.openPipelineModal = function (id) {
    const modal = document.getElementById('pipeline-modal');
    const form = document.getElementById('pipeline-form');
    const titleEl = document.getElementById('pipe-modal-title');
    if (!modal || !form) return;
    if (id) {
      const item = (store.data.pipeline || []).find(i => i.id === id);
      if (!item) return;
      activeEditPipeId = id;
      if (titleEl) titleEl.textContent = `Edit Initiative: ${item.name}`;
      document.getElementById('pipe-name').value = item.name || '';
      document.getElementById('pipe-category').value = item.category || '';
      document.getElementById('pipe-stage').value = item.stage || 'Discovery';
      document.getElementById('pipe-launch').value = item.targetLaunch || '';
      document.getElementById('pipe-rev').value = item.estMonthlyRevenue || 0;
      document.getElementById('pipe-summary').value = item.summary || '';
    } else {
      activeEditPipeId = null;
      if (titleEl) titleEl.textContent = 'Add Pipeline Initiative';
      form.reset();
    }
    modal.classList.add('active');
  };

  window.deletePipelineItem = function (id) {
    if (confirm('Delete this roadmap initiative?')) {
      store.deletePipelineItem(id);
      renderAllPanes();
    }
  };

  window.openBlogModal = function (id) {
    const modal = document.getElementById('blog-modal');
    const form = document.getElementById('blog-form');
    const titleEl = document.getElementById('blog-modal-title');
    if (!modal || !form) return;
    if (id) {
      const post = (store.data.blogPosts || []).find(p => p.id === id);
      if (!post) return;
      activeEditBlogId = id;
      if (titleEl) titleEl.textContent = 'Edit Blog Post';
      document.getElementById('blog-title').value = post.title || '';
      document.getElementById('blog-category').value = post.category || 'Engineering';
      document.getElementById('blog-date').value = post.dateLabel || '';
      document.getElementById('blog-excerpt').value = post.excerpt || '';
      document.getElementById('blog-link-label').value = post.linkLabel || '';
      document.getElementById('blog-link-url').value = post.linkUrl || '';
      document.getElementById('blog-published').checked = post.published !== false;
      document.getElementById('blog-featured').checked = Boolean(post.featured);
      const urlInput = document.getElementById('blog-image-url');
      if (urlInput) urlInput.value = (post.image || '').startsWith('data:') ? '' : (post.image || '');
      if (window.__setBlogImgPreview) window.__setBlogImgPreview(post.image || '');
    } else {
      activeEditBlogId = null;
      if (titleEl) titleEl.textContent = 'Add Website Blog Post';
      form.reset();
      document.getElementById('blog-date').value = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      document.getElementById('blog-published').checked = true;
      document.getElementById('blog-featured').checked = true;
      if (window.__setBlogImgPreview) window.__setBlogImgPreview('images/site/news-1.jpg');
    }
    modal.classList.add('active');
  };

  window.deleteBlogPost = function (id) {
    if (confirm('Delete this blog post? It will also be removed from the main website.')) {
      store.deleteBlogPost(id);
      renderAllPanes();
    }
  };

  // Mobile sidebar drawer toggle
  const portalMenuBtn = document.getElementById('portal-menu-btn');
  const portalSidebar = document.getElementById('portal-sidebar');
  const portalBackdrop = document.getElementById('portal-backdrop');
  if (portalMenuBtn && portalSidebar && portalBackdrop) {
    const closeDrawer = () => {
      portalSidebar.classList.remove('open');
      portalBackdrop.classList.remove('open');
    };
    portalMenuBtn.addEventListener('click', () => {
      portalSidebar.classList.add('open');
      portalBackdrop.classList.add('open');
    });
    portalBackdrop.addEventListener('click', closeDrawer);
    document.querySelectorAll('.sidebar .nav-item').forEach((item) => {
      item.addEventListener('click', closeDrawer);
    });
  }

  init();
});
