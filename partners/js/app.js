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
      authSection.style.display = 'flex';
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

    renderOverviewPane(metrics, liveUser);
    renderSoftwarePane();
    renderSaasPane();
    renderStatementPane(metrics, liveUser);
    renderCharts(metrics, liveUser);

    if (auth.isAdmin()) {
      renderAdminPanes(metrics);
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

    annList.innerHTML = store.data.announcements.map(ann => {
      const isPinned = Boolean(ann.isPinned);
      const tagClass = ann.badgeColor || 'emerald';
      return `
        <article class="bulletin-card ${isPinned ? 'pinned' : ''}">
          <div class="bulletin-top-strip">
            <span class="bulletin-tag ${tagClass}">${ann.category || 'EXECUTIVE UPDATE'}</span>
            ${isPinned ? `
              <span style="font-size:11px; font-weight:600; color:var(--emerald-dark); display:flex; align-items:center; gap:4px;">
                <svg width="12" height="12" fill="currentColor" viewBox="0 0 24 24"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/></svg>
                Pinned
              </span>
            ` : ''}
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
      const emeraldGradient = ctx.createLinearGradient(0, 0, 0, 220);
      emeraldGradient.addColorStop(0, 'rgba(16, 208, 127, 0.25)');
      emeraldGradient.addColorStop(0.65, 'rgba(16, 208, 127, 0.04)');
      emeraldGradient.addColorStop(1, 'rgba(16, 208, 127, 0.00)');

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
              borderColor: '#10d07f',
              backgroundColor: emeraldGradient,
              fill: true,
              tension: 0.4,
              borderWidth: 2.8,
              pointBackgroundColor: '#ffffff',
              pointBorderColor: '#10d07f',
              pointBorderWidth: 2.5,
              pointRadius: 4,
              pointHoverRadius: 6,
              pointHoverBackgroundColor: '#10d07f',
              pointHoverBorderColor: '#ffffff',
              pointHoverBorderWidth: 2
            },
            {
              label: 'Software Sales',
              data: swData,
              borderColor: '#1b1b1b',
              backgroundColor: 'transparent',
              borderDash: [5, 4],
              tension: 0.4,
              borderWidth: 2,
              pointRadius: 0,
              pointHoverRadius: 4
            },
            {
              label: 'SaaS Run-Rate',
              data: saasData,
              borderColor: '#0f9ded',
              backgroundColor: 'transparent',
              tension: 0.4,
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
                font: { family: 'Poppins', size: 11, weight: '500' },
                color: '#525866',
                padding: 16
              }
            },
            tooltip: {
              backgroundColor: '#1b1b1b',
              titleFont: { family: 'Poppins', size: 12, weight: '600' },
              bodyFont: { family: 'Poppins', size: 11 },
              padding: 12,
              cornerRadius: 8,
              boxPadding: 4,
              callbacks: {
                label: (ctx) => `  ${ctx.dataset.label}: ${symbol}${new Intl.NumberFormat('en-US').format(Math.round(ctx.parsed.y))}`
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { font: { family: 'Poppins', size: 11, weight: '500' }, color: '#868e9e' }
            },
            y: {
              border: { dash: [4, 4] },
              grid: { color: 'rgba(0, 0, 0, 0.04)' },
              ticks: {
                font: { family: 'Poppins', size: 10 },
                color: '#868e9e',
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
      const pGradient = pCtx.createLinearGradient(0, 0, 0, 110);
      pGradient.addColorStop(0, 'rgba(16, 208, 127, 0.30)');
      pGradient.addColorStop(0.7, 'rgba(16, 208, 127, 0.04)');
      pGradient.addColorStop(1, 'rgba(16, 208, 127, 0.00)');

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
            borderColor: '#10d07f',
            backgroundColor: pGradient,
            fill: true,
            tension: 0.35,
            borderWidth: 2.8,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#10d07f',
            pointBorderWidth: 2.5,
            pointRadius: 5,
            pointHoverRadius: 7
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#1b1b1b',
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
              ticks: { font: { family: 'Poppins', size: 11, weight: '500' }, color: '#868e9e' }
            },
            y: {
              border: { dash: [4, 4] },
              grid: { color: 'rgba(0, 0, 0, 0.04)' },
              ticks: {
                font: { family: 'Poppins', size: 10 },
                color: '#868e9e',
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
                <div class="fleet-avatar">${saas.name.substring(0, 2).toUpperCase()}</div>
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
            <strong>${s.name}</strong><br>
            <span style="font-size:11px; color:var(--text-muted)">${s.tagline}</span>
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
        sub: 'Official equity returns and certified partner disbursement',
        actionLabel: 'Print Certified Statement',
        actionFn: () => window.print()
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

          if (activeEditSaasId) {
            store.updateSaas(activeEditSaasId, {
              name, tagline, status, url, mrr, activeUsers, uptime, growthRate
            });
          } else {
            store.addSaas({
              name, tagline, status, url, mrr, activeUsers, uptime, growthRate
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

    // Announcement Form Submit
    if (announcementForm) {
      announcementForm.addEventListener('submit', (e) => {
        e.preventDefault();
        try {
          const title = document.getElementById('ann-title').value;
          const body = document.getElementById('ann-body').value;
          const category = document.getElementById('ann-category').value;

          store.addAnnouncement({ title, body, category });
          announcementModal.classList.remove('active');
          announcementForm.reset();
          renderAllPanes();
        } catch (err) {
          alert(err.message);
        }
      });
    }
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

  // SaaS
  window.openCreateSaasModal = function () {
    activeEditSaasId = null;
    document.getElementById('saas-modal-title').textContent = 'Deploy SaaS Asset';
    saasForm.reset();
    document.getElementById('saas-status').value = 'live';
    document.getElementById('saas-uptime').value = '99.98% uptime';
    document.getElementById('saas-growth').value = '+15% MoM';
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
    announcementModal.classList.add('active');
  };

  init();
});
