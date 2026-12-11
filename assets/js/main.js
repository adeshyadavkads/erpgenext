(function () {
  // 1. Mega-menus & Mobile Drawer
  const triggers = document.querySelectorAll('[data-mega-trigger]');
  const panels = document.querySelectorAll('.mega-panel');
  let closeTimer = null;

  function closeAllMegas() {
    panels.forEach((p) => p.classList.remove('open'));
    triggers.forEach((t) => t.setAttribute('aria-expanded', 'false'));
  }

  function openMega(id) {
    clearTimeout(closeTimer);
    closeAllMegas();
    const panel = document.getElementById(id);
    const trigger = document.querySelector(`[data-mega-trigger="${id}"]`);
    if (panel && trigger) {
      panel.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
    }
  }

  triggers.forEach((btn) => {
    const id = btn.getAttribute('data-mega-trigger');
    const item = btn.closest('.nav-item');

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = document.getElementById(id)?.classList.contains('open');
      if (isOpen) closeAllMegas();
      else openMega(id);
    });

    if (item) {
      item.addEventListener('mouseenter', () => {
        if (window.innerWidth > 1080) openMega(id);
      });
      item.addEventListener('mouseleave', () => {
        if (window.innerWidth > 1080) closeTimer = setTimeout(closeAllMegas, 160);
      });
    }
  });

  panels.forEach((panel) => {
    panel.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    panel.addEventListener('mouseleave', () => {
      if (window.innerWidth > 1080) closeTimer = setTimeout(closeAllMegas, 160);
    });
  });

  const mobileToggle = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  function closeMobileDrawer() {
    if (mobileDrawer && mobileToggle) {
      mobileDrawer.classList.remove('open');
      mobileToggle.setAttribute('aria-expanded', 'false');
    }
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.site-header')) {
      closeAllMegas();
      closeMobileDrawer();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllMegas();
      closeMobileDrawer();
      closeModal();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1080) closeMobileDrawer();
    else closeAllMegas();
  });

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      closeAllMegas();
      const open = mobileDrawer.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileDrawer);
    });
  }

  // 2. Toast helper
  function ensureToast() {
    let el = document.getElementById('erp-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'erp-toast';
      el.className = 'erp-toast';
      document.body.appendChild(el);
    }
    return el;
  }

  let toastTimer = null;
  window.erpToast = function (msg) {
    const el = ensureToast();
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3400);
  };

  // 3. Light-Theme Modal Helper
  function ensureModal() {
    let backdrop = document.getElementById('erp-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'erp-modal-backdrop';
      backdrop.className = 'erp-modal-backdrop';
      backdrop.innerHTML =
        '<div class="erp-modal" role="dialog" aria-modal="true" aria-labelledby="erp-modal-title">' +
        '<div class="erp-modal-head"><h3 id="erp-modal-title">Preview</h3><button class="erp-modal-close" aria-label="Close modal">&times;</button></div>' +
        '<div class="erp-modal-body" id="erp-modal-body"></div></div>';
      document.body.appendChild(backdrop);
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop || e.target.closest('.erp-modal-close')) closeModal();
      });
    }
    return backdrop;
  }

  function openModal(title, html) {
    const backdrop = ensureModal();
    document.getElementById('erp-modal-title').textContent = title;
    document.getElementById('erp-modal-body').innerHTML = html;
    backdrop.classList.add('open');
  }

  function closeModal() {
    const backdrop = document.getElementById('erp-modal-backdrop');
    if (backdrop) {
      backdrop.querySelectorAll('video').forEach((v) => v.pause());
      backdrop.classList.remove('open');
    }
  }

  // Hero Interactive ERP Dashboard Preview Tabs
  const heroDashTitle = document.getElementById('hero-dash-title');
  const heroDashBody = document.getElementById('hero-dash-body');
  const heroNavBtns = document.querySelectorAll('[data-hero-tab]');
  if (heroDashTitle && heroDashBody && heroNavBtns.length) {
    const svg = (paths, stroke = '#3438F5', size = 16) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
    const kpiCard = (tone, stroke, paths, label, val, sub) =>
      `<div class="erp-kpi-card"><span class="erp-kpi-ic ${tone}">${svg(paths, stroke)}</span><div class="erp-kpi-meta"><small>${label}</small><b>${val}</b><span>${sub}</span></div></div>`;
    const initialBody = heroDashBody.innerHTML;
    const views = {
      dashboard: { title: 'Dashboard', html: initialBody },
      invoices: {
        title: 'Invoices',
        html:
          '<div class="erp-kpi-row">' +
          kpiCard('cob', '#3438F5', '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>', 'Paid (30d)', '₹18,940', '94% on-time') +
          kpiCard('mint', '#12A879', '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>', 'Awaiting Pay', '₹4,850', '3 open invoices') +
          kpiCard('pur', '#3438F5', '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', 'Avg Payout', '1.4 Days', 'ACH &amp; Cards') +
          '</div>' +
          '<div class="erp-chart-box" style="display:flex;flex-direction:column;gap:8px;font-size:12.5px">' +
          '<div style="display:flex;justify-content:space-between;padding:6px 4px;border-bottom:1px solid #E5E9F2"><span><strong>#INV-2048</strong> · Purple Daisy Studio</span><span class="status-chip success">Paid · ₹3,450</span></div>' +
          '<div style="display:flex;justify-content:space-between;padding:6px 4px;border-bottom:1px solid #E5E9F2"><span><strong>#INV-2049</strong> · Summit Design Lab</span><span class="status-chip info">Sent · ₹2,650</span></div>' +
          '<div style="display:flex;justify-content:space-between;padding:6px 4px"><span><strong>#INV-2050</strong> · Speaker Labs</span><span class="status-chip warn">Due in 3d · ₹2,200</span></div></div>',
      },
      expenses: {
        title: 'Expenses & Receipts',
        html:
          '<div class="erp-kpi-row">' +
          kpiCard('mint', '#12A879', '<path d="M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2l-3 2-3-2-2 2-2-2-3 2-3-2z"/><line x1="8" y1="9" x2="16" y2="9"/>', 'OCR Matched', '48', '100% receipt proof') +
          kpiCard('cob', '#3438F5', '<rect x="3" y="10" width="18" height="11" rx="1"/><polygon points="12 2 2 8 22 8"/>', 'Bank Sync', '₹14,200', 'Auto-categorized') +
          kpiCard('pur', '#3438F5', '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', 'Tax Deductible', '₹11,640', 'Audit ready') +
          '</div>' +
          '<div class="erp-chart-box" style="display:flex;flex-direction:column;gap:8px;font-size:12.5px">' +
          '<div style="display:flex;justify-content:space-between;padding:6px 4px;border-bottom:1px solid #E5E9F2"><span>Cloud Infrastructure · Nov 28</span><strong>₹420.00</strong></div>' +
          '<div style="display:flex;justify-content:space-between;padding:6px 4px;border-bottom:1px solid #E5E9F2"><span>The Supply Store · Receipt #991</span><strong>₹234.50</strong></div>' +
          '<div style="display:flex;justify-content:space-between;padding:6px 4px"><span>Software Subscriptions · Auto-rule</span><strong>₹189.00</strong></div></div>',
      },
      reports: {
        title: 'Financial Reports',
        html:
          '<div class="erp-kpi-row">' +
          kpiCard('cob', '#3438F5', '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>', 'Gross Margin', '64.2%', '↑ 3.1% vs Oct') +
          kpiCard('mint', '#12A879', '<polyline points="20 6 9 17 4 12"/>', 'Balance Sheet', 'Balanced', 'Double-entry') +
          kpiCard('pur', '#3438F5', '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>', 'Tax Reserve', '₹2,645', 'On track') +
          '</div>' +
          '<div class="erp-chart-box" style="display:flex;flex-direction:column;gap:8px;font-size:12.5px">' +
          '<div style="display:flex;justify-content:space-between;padding:6px 4px;border-bottom:1px solid #E5E9F2"><span>Profit &amp; Loss Statement (YTD)</span><span class="status-chip success">Ready to export</span></div>' +
          '<div style="display:flex;justify-content:space-between;padding:6px 4px;border-bottom:1px solid #E5E9F2"><span>Cash Flow Summary</span><span class="status-chip info">+₹10,580 Net</span></div>' +
          '<div style="display:flex;justify-content:space-between;padding:6px 4px"><span>General Ledger CSV / PDF</span><span class="status-chip success">1-Click CPA Share</span></div></div>',
      },
      payroll: {
        title: 'Payroll',
        html:
          '<div class="erp-kpi-row">' +
          kpiCard('cob', '#3438F5', '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>', 'Team Paid', '9 People', 'W-2 &amp; 1099') +
          kpiCard('mint', '#12A879', '<rect x="3" y="10" width="18" height="11" rx="1"/><polygon points="12 2 2 8 22 8"/>', 'Direct Deposit', 'Scheduled', 'Nov 30 Payday') +
          kpiCard('pur', '#3438F5', '<polyline points="20 6 9 17 4 12"/>', 'Tax Filings', 'Automated', '100% accurate') +
          '</div>' +
          '<div class="erp-chart-box" style="display:flex;flex-direction:column;gap:8px;font-size:12.5px">' +
          '<div style="display:flex;justify-content:space-between;padding:6px 4px;border-bottom:1px solid #E5E9F2"><span>Salaried &amp; Hourly Payroll</span><strong>₹18,420.00</strong></div>' +
          '<div style="display:flex;justify-content:space-between;padding:6px 4px"><span>Contractor Payouts (1099-NEC)</span><strong>₹4,950.00</strong></div></div>',
      },
      settings: {
        title: 'ERP Connections',
        html:
          '<div class="erp-chart-box" style="display:flex;flex-direction:column;gap:10px;font-size:13px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:#F8FAFF;border-radius:10px"><span><strong>Business Checking •••• 4821</strong><br><small style="color:#535B70">Plaid real-time bank feed</small></span><span class="status-chip success">Connected</span></div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:#F8FAFF;border-radius:10px"><span><strong>Online Payments (Cards &amp; ACH)</strong><br><small style="color:#535B70">Instant Pay Now on invoices</small></span><span class="status-chip info">Active</span></div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px;background:#F8FAFF;border-radius:10px"><span><strong>Shopify &amp; Make.com Workflows</strong><br><small style="color:#535B70">Pro Plan automation</small></span><span class="status-chip success">Synced</span></div></div>',
      },
    };

    heroNavBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        heroNavBtns.forEach((b) => b.classList.remove('on'));
        btn.classList.add('on');
        const key = btn.getAttribute('data-hero-tab');
        const v = views[key];
        if (v) {
          heroDashTitle.textContent = v.title;
          heroDashBody.innerHTML = v.html;
        }
      });
    });
  }

  // Video Story & Walkthrough Modal
  document.querySelectorAll('[data-video-story]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-name') || 'Erpgenext Walkthrough';
      const role = btn.getAttribute('data-role') || 'Small Business ERP';
      const quote = btn.getAttribute('data-quote') || '';
      const metric = btn.getAttribute('data-metric') || 'Saves 8+ hours every month with Erpgenext';
      const vid = btn.getAttribute('data-video') || 'https://assets.mixkit.co/videos/42648/42648-720.mp4';
      openModal(
        name + ' — Story & Walkthrough',
        `<div style="display:flex;flex-direction:column;gap:18px">
          <div style="border-radius:12px;overflow:hidden;border:1px solid #E5E9F2;background:#F8FAFF;aspect-ratio:16/9">
            <video src="${vid}" controls autoplay muted playsinline loop style="width:100%;height:100%;object-fit:cover;display:block"></video>
          </div>
          <div>
            <span class="status-chip success" style="margin-bottom:10px">${metric}</span>
            <p style="font-family:var(--font-heading);font-size:20px;font-weight:600;line-height:1.35;margin:0 0 10px;color:#24264B">“${quote}”</p>
            <p style="margin:0 0 16px;font-size:13.5px;color:#535B70"><strong>${name}</strong> · ${role}</p>
            <a class="btn" href="signup.html">Get started free</a>
            <a class="btn o" href="dashboard.html" style="margin-left:8px">Open Live ERP Console</a>
          </div>
        </div>`
      );
    });
  });

  // Blog article reader modal
  document.querySelectorAll('.blog-card[data-article]').forEach((card) => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      const title = card.querySelector('h3')?.textContent || 'Erpgenext Guide';
      const summary = card.querySelector('p')?.textContent || '';
      const category = card.getAttribute('data-category') || 'Erpgenext Insights';
      openModal(
        category,
        `<h2 style="font-size:26px;line-height:1.2;margin-bottom:12px;color:#24264B">${title}</h2>
         <p style="font-size:15.5px;line-height:1.65;color:#535B70;margin:0 0 14px">${summary}</p>
         <p style="font-size:15px;line-height:1.65;color:#535B70;margin:0 0 14px">With <strong>Erpgenext</strong>, small business teams unify general ledger accounting, automated bank reconciliation, invoicing, receipt capture, and payroll into one real-time ERP workflow—eliminating manual spreadsheet exports before month-end close.</p>
         <div style="background:#F8FAFF;border:1px solid #E5E9F2;border-radius:12px;padding:16px 18px;margin:16px 0">
           <strong style="display:block;font-size:13.5px;color:#24264B;margin-bottom:8px">Key takeaways for your team:</strong>
           <ul style="margin:0;padding-left:18px;font-size:14px;color:#535B70;line-height:1.65">
             <li>Standardize weekly transaction categorization and receipt matching to stay audit-ready.</li>
             <li>Connect live bank feeds in Erpgenext Pro to spot cash flow gaps early.</li>
             <li>Review Profit &amp; Loss, Balance Sheet, and Cash Flow reports in one click.</li>
           </ul>
         </div>
         <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
           <a class="btn" href="signup.html">Get started with Erpgenext</a>
           <a class="btn o" href="tools.html">Explore templates &amp; calculators</a>
         </div>`
      );
    });
  });

  // 4. FAQ Expand All / Collapse All
  document.querySelectorAll('.faq-section').forEach((sec) => {
    const expandBtn = sec.querySelector('[data-faq-expand]');
    const collapseBtn = sec.querySelector('[data-faq-collapse]');
    const items = sec.querySelectorAll('details');
    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        const allOpen = Array.from(items).every((d) => d.open);
        items.forEach((d) => (d.open = collapseBtn ? true : !allOpen));
        if (!collapseBtn) expandBtn.textContent = allOpen ? 'Expand all' : 'Collapse all';
      });
    }
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => items.forEach((d) => (d.open = false)));
    }
  });

  // 5. Homepage Reasons interactive switcher
  const reasonBox = document.querySelector('[data-reason-tabs]');
  if (reasonBox) {
    const items = reasonBox.querySelectorAll('.reason-item');
    const previewTag = document.getElementById('reason-tag');
    const previewBody = document.getElementById('reason-preview-body');
    const previewCta = document.getElementById('reason-cta');
    const previews = {
      accounting: {
        tag: 'Accounting Workspace',
        href: 'accounting.html',
        html:
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px"><strong style="font-size:15px;color:#24264B">General Ledger &amp; Cash Flow</strong><span class="status-chip success">+₹50,895 Net</span></div>' +
          '<div class="reason-kpi-2"><div style="background:#F8FAFF;border:1px solid #E5E9F2;padding:12px;border-radius:10px"><small style="color:#535B70;display:block">Cash Inflow</small><strong style="font-size:17px;color:#24264B">₹122,825.00</strong></div><div style="background:#F8FAFF;border:1px solid #E5E9F2;padding:12px;border-radius:10px"><small style="color:#535B70;display:block">Cash Outflow</small><strong style="font-size:17px;color:#24264B">₹71,929.60</strong></div></div>' +
          '<div style="border-top:1px solid #E5E9F2;padding-top:12px;font-size:13px;display:flex;flex-direction:column;gap:8px">' +
          '<div style="display:flex;justify-content:space-between"><span>Nov 12 · The Supply Store</span><strong style="color:#12A879">Auto-categorized ✓</strong></div>' +
          '<div style="display:flex;justify-content:space-between"><span>Nov 10 · IT Tech Inc.</span><strong style="color:#12A879">Matched to receipt ✓</strong></div>' +
          '<div style="display:flex;justify-content:space-between"><span>Nov 08 · Studio Retainer</span><strong style="color:#3438F5">+₹4,200.00</strong></div></div>',
      },
      invoicing: {
        tag: 'Invoicing Builder',
        href: 'invoicing.html',
        html:
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px"><strong style="font-size:15px;color:#24264B">Invoice #INV-2048</strong><span class="status-chip info">Paid in 1 day</span></div>' +
          '<div style="border:1px solid #E5E9F2;background:#F8FAFF;border-radius:10px;padding:14px;margin-bottom:12px">' +
          '<div style="font-size:12.5px;color:#535B70;margin-bottom:4px">Billed to: Purple Daisy Studio</div>' +
          '<div style="font-size:26px;font-family:var(--font-heading);font-weight:700;color:#24264B">₹3,450.00 INR</div></div>' +
          '<div style="font-size:13px;display:flex;flex-direction:column;gap:8px">' +
          '<div style="display:flex;justify-content:space-between"><span>Brand &amp; ERP Setup</span><strong>₹2,200.00</strong></div>' +
          '<div style="display:flex;justify-content:space-between"><span>Monthly Retainer</span><strong>₹1,250.00</strong></div>' +
          '<div style="margin-top:6px;background:#E9FAF7;color:#12A879;padding:9px 12px;border-radius:8px;font-weight:600;text-align:center">Automatic reminder &amp; Pay Now enabled</div></div>',
      },
      payments: {
        tag: 'Online Payments',
        href: 'payments.html',
        html:
          '<div style="text-align:center;padding:8px 0">' +
          '<div style="display:inline-flex;align-items:center;gap:8px;background:#3438F5;color:#fff;padding:11px 24px;border-radius:30px;font-weight:600;font-size:14.5px;margin-bottom:16px">Pay ₹5,600.00 Now</div>' +
          '<div class="reason-pay-3">' +
          '<div style="border:1.5px solid #3438F5;background:#F1F3FF;border-radius:10px;padding:11px;font-size:12px;font-weight:600;color:#24264B">Credit Card<br><span style="font-weight:400;color:#535B70">1-2 days</span></div>' +
          '<div style="border:1px solid #E5E9F2;background:#F8FAFF;border-radius:10px;padding:11px;font-size:12px;font-weight:600;color:#24264B">Bank ACH<br><span style="font-weight:400;color:#535B70">1% fee</span></div>' +
          '<div style="border:1px solid #E5E9F2;background:#F8FAFF;border-radius:10px;padding:11px;font-size:12px;font-weight:600;color:#24264B">Apple Pay<br><span style="font-weight:400;color:#535B70">Instant tap</span></div></div>' +
          '<div style="background:#E9FAF7;color:#12A879;border-radius:8px;padding:10px;font-size:12.5px;font-weight:600">Synced automatically into your Erpgenext ledger</div></div>',
      },
      payroll: {
        tag: 'Payroll Automation',
        href: 'payroll.html',
        html:
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px"><strong style="font-size:15px;color:#24264B">November Payroll Run</strong><span class="status-chip success">Tax Auto-Filed ✓</span></div>' +
          '<div style="display:flex;flex-direction:column;gap:9px;font-size:13px">' +
          '<div style="display:flex;justify-content:space-between;padding:10px 12px;background:#F8FAFF;border:1px solid #E5E9F2;border-radius:8px"><span>6 Salaried &amp; Hourly Employees</span><strong>₹18,420.00</strong></div>' +
          '<div style="display:flex;justify-content:space-between;padding:10px 12px;background:#F8FAFF;border:1px solid #E5E9F2;border-radius:8px"><span>3 Contractors (1099-NEC)</span><strong>₹4,950.00</strong></div>' +
          '<div style="display:flex;justify-content:space-between;padding:10px 12px;background:#F1F3FF;border-radius:8px;color:#24264B"><span>Direct Deposit Status</span><strong style="color:#3438F5">Scheduled · Nov 30</strong></div></div>',
      },
    };

    items.forEach((item) => {
      item.addEventListener('click', () => {
        items.forEach((i) => i.classList.remove('on'));
        item.classList.add('on');
        const key = item.getAttribute('data-reason');
        const data = previews[key];
        if (data && previewTag && previewBody) {
          previewTag.textContent = data.tag;
          previewBody.innerHTML = data.html;
          if (previewCta) previewCta.setAttribute('href', data.href);
        }
      });
    });
  }

  // 6. Billing Toggle (Monthly / Annual)
  document.querySelectorAll('[data-billing-toggle]').forEach((wrap) => {
    const btns = wrap.querySelectorAll('button[data-cycle]');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cycle = btn.getAttribute('data-cycle');
        btns.forEach((b) => b.classList.toggle('on', b === btn));
        document.querySelectorAll('[data-price-annual][data-price-monthly]').forEach((el) => {
          el.innerHTML = cycle === 'monthly' ? el.getAttribute('data-price-monthly') : el.getAttribute('data-price-annual');
        });
        document.querySelectorAll('[data-billnote-annual][data-billnote-monthly]').forEach((el) => {
          el.textContent = cycle === 'monthly' ? el.getAttribute('data-billnote-monthly') : el.getAttribute('data-billnote-annual');
        });
      });
    });
  });

  // 7. US / Canada Payroll Switcher
  document.querySelectorAll('[data-region-toggle]').forEach((wrap) => {
    const btns = wrap.querySelectorAll('button[data-region]');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const region = btn.getAttribute('data-region');
        document.querySelectorAll('[data-region-toggle] button[data-region]').forEach((b) => {
          b.classList.toggle('on', b.getAttribute('data-region') === region);
        });
        document.querySelectorAll('[data-us][data-ca]').forEach((el) => {
          el.innerHTML = region === 'ca' ? el.getAttribute('data-ca') : el.getAttribute('data-us');
        });
      });
    });
  });

  // 8. Estimates Deposit Tabs
  const depWrap = document.querySelector('[data-deposit-tabs]');
  if (depWrap) {
    const tabs = depWrap.querySelectorAll('.dep-tab');
    const badge = document.getElementById('dep-preview-badge');
    const amount = document.getElementById('dep-preview-amount');
    tabs.forEach((t) => {
      t.addEventListener('click', () => {
        tabs.forEach((x) => x.classList.remove('on'));
        t.classList.add('on');
        if (badge) badge.textContent = t.getAttribute('data-badge') || '⊕ Request deposit';
        if (amount) amount.textContent = t.getAttribute('data-amount') || '₹2,632.75';
      });
    });
  }

  // 9. Newsletter Subscribe Forms
  document.querySelectorAll('form[data-newsletter]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = form.querySelector('input[type="email"]')?.value?.trim();
      if (!email) {
        window.erpToast('Please enter a valid email address.');
        return;
      }
      window.erpToast('Subscribed ' + email + ' to Erpgenext updates!');
      form.reset();
    });
  });

  // 10. Blog Load More & Search Filter
  const searchTrigger = document.querySelector('[data-blog-search-toggle]');
  const searchBar = document.getElementById('blog-search-bar');
  if (searchTrigger && searchBar) {
    searchTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      searchBar.style.display = searchBar.style.display === 'none' ? 'flex' : 'none';
      searchBar.querySelector('input')?.focus();
    });
  }

  const blogSearchInput = document.getElementById('blog-search-input');
  if (blogSearchInput) {
    blogSearchInput.addEventListener('input', () => {
      const q = blogSearchInput.value.toLowerCase().trim();
      document.querySelectorAll('.blog-card').forEach((card) => {
        const text = card.textContent.toLowerCase();
        card.style.display = !q || text.includes(q) ? '' : 'none';
      });
    });
  }

  document.querySelectorAll('[data-load-more]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const hidden = document.querySelectorAll('.extra-blog-card[hidden]');
      if (hidden.length > 0) {
        hidden.forEach((c) => c.removeAttribute('hidden'));
        btn.textContent = 'All articles shown ✓';
      } else {
        window.erpToast('Showing all featured articles in this category.');
      }
    });
  });

  // 11. Back to top
  document.querySelectorAll('.back-to-top').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
})();
