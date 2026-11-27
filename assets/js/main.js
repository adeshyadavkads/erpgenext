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
      if (isOpen) {
        closeAllMegas();
      } else {
        openMega(id);
      }
    });

    if (item) {
      item.addEventListener('mouseenter', () => {
        if (window.innerWidth > 820) openMega(id);
      });
      item.addEventListener('mouseleave', () => {
        if (window.innerWidth > 820) {
          closeTimer = setTimeout(closeAllMegas, 160);
        }
      });
    }
  });

  panels.forEach((panel) => {
    panel.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    panel.addEventListener('mouseleave', () => {
      if (window.innerWidth > 820) {
        closeTimer = setTimeout(closeAllMegas, 160);
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.site-header')) {
      closeAllMegas();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllMegas();
      closeModal();
    }
  });

  const mobileToggle = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(open));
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

  // 3. Modal helper (for Customer Video Stories & Blog Articles)
  function ensureModal() {
    let backdrop = document.getElementById('erp-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'erp-modal-backdrop';
      backdrop.className = 'erp-modal-backdrop';
      backdrop.innerHTML =
        '<div class="erp-modal" role="dialog" aria-modal="true" aria-labelledby="erp-modal-title">' +
        '<div class="erp-modal-head"><h3 id="erp-modal-title">Story</h3><button class="erp-modal-close" aria-label="Close modal">&times;</button></div>' +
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

  // Hero ERP Presentation Video Chapter Switcher
  const heroVideo = document.getElementById('hero-erp-video');
  const heroVideoButtons = document.querySelectorAll('[data-hero-video]');
  if (heroVideo && heroVideoButtons.length) {
    heroVideoButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        heroVideoButtons.forEach((b) => b.classList.remove('on'));
        btn.classList.add('on');
        const src = btn.getAttribute('data-hero-video');
        const poster = btn.getAttribute('data-poster');
        if (poster) heroVideo.setAttribute('poster', poster);
        if (src && heroVideo.getAttribute('src') !== src) {
          heroVideo.src = src;
          heroVideo.load();
          heroVideo.play().catch(() => {});
        }
      });
    });
  }

  document.querySelectorAll('[data-video-story]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-name') || 'Erpgenext Customer';
      const role = btn.getAttribute('data-role') || 'Small Business Owner';
      const quote = btn.getAttribute('data-quote') || '';
      const metric = btn.getAttribute('data-metric') || 'Saves 8+ hours every month with Erpgenext';
      const img = btn.getAttribute('data-img') || btn.querySelector('img')?.src || '';
      const vid = btn.getAttribute('data-video') || 'https://assets.mixkit.co/videos/42666/42666-720.mp4';
      openModal(
        name + ' — Presentation & Story',
        `<div style="display:flex;flex-direction:column;gap:18px">
          <div style="border-radius:10px;overflow:hidden;background:#05125f;aspect-ratio:16/9">
            <video src="${vid}" poster="${img}" controls autoplay muted playsinline loop style="width:100%;height:100%;object-fit:cover;display:block"></video>
          </div>
          <div>
            <span style="display:inline-block;background:#e9f1ff;color:#1f3dff;font-size:11px;font-weight:700;padding:4px 10px;border-radius:99px;margin-bottom:10px">${metric}</span>
            <p style="font-family:var(--serif);font-size:21px;line-height:1.3;margin:0 0 12px;color:#05125f">“${quote}”</p>
            <p style="margin:0 0 16px;font-size:13px;color:#4b527a"><strong>${name}</strong> · ${role}</p>
            <a class="btn" href="signup.html">Try Erpgenext Free</a>
            <a class="btn o" href="dashboard.html" style="margin-left:8px">Launch Live ERP Demo</a>
          </div>
        </div>`
      );
    });
  });

  // Blog card reader modal (for cards without external href or marked data-article)
  document.querySelectorAll('.blog-card[data-article]').forEach((card) => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      const title = card.querySelector('h3')?.textContent || 'Erpgenext Guide';
      const summary = card.querySelector('p')?.textContent || '';
      const img = card.querySelector('img')?.src || '';
      const category = card.getAttribute('data-category') || 'Erpgenext Insights';
      openModal(
        category,
        `${img ? `<img src="${img}" alt="${title}" style="width:100%;height:210px;object-fit:cover;border-radius:10px;margin-bottom:16px">` : ''}
         <h2 style="font-size:26px;line-height:1.2;margin-bottom:12px;color:#05125f">${title}</h2>
         <p style="font-size:15px;line-height:1.65;color:#272d4d;margin:0 0 14px">${summary}</p>
         <p style="font-size:14.5px;line-height:1.65;color:#272d4d;margin:0 0 14px">With <strong>Erpgenext</strong>, small business teams unify general ledger accounting, automated bank reconciliation, invoicing, receipt capture, and payroll into one real-time ERP workflow—eliminating manual spreadsheet exports before month-end close.</p>
         <div style="background:#faf6f0;border:1px solid #d9d8eb;border-radius:10px;padding:14px 16px;margin:16px 0">
           <strong style="display:block;font-size:13px;color:#05125f;margin-bottom:6px">Key takeaways for your business:</strong>
           <ul style="margin:0;padding-left:18px;font-size:13.5px;color:#2f3554;line-height:1.6">
             <li>Standardize weekly transaction categorization and receipt matching to stay audit-ready.</li>
             <li>Connect live bank feeds in Erpgenext Pro to spot cash flow gaps early.</li>
             <li>Review your Profit &amp; Loss, Balance Sheet, and Cash Flow reports in one click.</li>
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
        if (!collapseBtn) {
          expandBtn.textContent = allOpen ? 'Expand all' : 'Collapse all';
        }
      });
    }
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        items.forEach((d) => (d.open = false));
      });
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
        tag: 'Explore Accounting',
        href: 'accounting.html',
        html:
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><strong style="font-size:15px;color:#05125f">General Ledger &amp; Cash Flow</strong><span style="background:#d9f7e6;color:#126e3a;padding:3px 9px;border-radius:99px;font-size:11px;font-weight:700">+$50,895 Net</span></div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px"><div style="background:#f5f7ff;padding:10px;border-radius:8px"><small style="color:#4b527a;display:block">Cash Inflow</small><strong style="font-size:16px;color:#05125f">$122,825.00</strong></div><div style="background:#f5f7ff;padding:10px;border-radius:8px"><small style="color:#4b527a;display:block">Cash Outflow</small><strong style="font-size:16px;color:#05125f">$71,929.60</strong></div></div>' +
          '<div style="border-top:1px solid #eceef8;padding-top:10px;font-size:12.5px;display:flex;flex-direction:column;gap:8px">' +
          '<div style="display:flex;justify-content:space-between"><span>Nov 12 · The Supply Store</span><strong style="color:#1a9a4a">Auto-categorized ✓</strong></div>' +
          '<div style="display:flex;justify-content:space-between"><span>Nov 10 · IT Tech Inc.</span><strong style="color:#1a9a4a">Matched to receipt ✓</strong></div>' +
          '<div style="display:flex;justify-content:space-between"><span>Nov 08 · Studio Retainer</span><strong style="color:#1f3dff">+$4,200.00</strong></div></div>'
      },
      invoicing: {
        tag: 'Explore Invoicing',
        href: 'invoicing.html',
        html:
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><strong style="font-size:15px;color:#05125f">Invoice #INV-2048</strong><span style="background:#dce6ff;color:#1f3dff;padding:3px 9px;border-radius:99px;font-size:11px;font-weight:700">Paid in 1 day</span></div>' +
          '<div style="border:1px solid #e3e6f5;border-radius:8px;padding:12px;margin-bottom:12px">' +
          '<div style="font-size:12px;color:#4b527a;margin-bottom:4px">Billed to: Purple Daisy Studio</div>' +
          '<div style="font-size:24px;font-family:var(--serif);color:#05125f">$3,450.00 USD</div></div>' +
          '<div style="font-size:12.5px;display:flex;flex-direction:column;gap:7px">' +
          '<div style="display:flex;justify-content:space-between"><span>Brand &amp; ERP Setup</span><strong>$2,200.00</strong></div>' +
          '<div style="display:flex;justify-content:space-between"><span>Monthly Retainer</span><strong>$1,250.00</strong></div>' +
          '<div style="margin-top:6px;background:#e9f1ff;color:#1f3dff;padding:8px 10px;border-radius:6px;font-weight:700;text-align:center">Automatic reminder &amp; Pay Now enabled</div></div>'
      },
      payments: {
        tag: 'Explore Online Payments',
        href: 'payments.html',
        html:
          '<div style="text-align:center;padding:8px 0">' +
          '<div style="display:inline-block;background:#1f3dff;color:#fff;padding:10px 22px;border-radius:99px;font-weight:700;font-size:14px;margin-bottom:14px">🔒 Pay $5,600.00 Now</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:14px">' +
          '<div style="border:1.5px solid #1f3dff;background:#f4f7ff;border-radius:8px;padding:10px;font-size:11.5px;font-weight:700;color:#05125f">💳 Credit Card<br><span style="font-weight:400;color:#4b527a">1-2 days</span></div>' +
          '<div style="border:1px solid #dfe2f0;border-radius:8px;padding:10px;font-size:11.5px;font-weight:700;color:#05125f">🏦 Bank ACH<br><span style="font-weight:400;color:#4b527a">1% fee</span></div>' +
          '<div style="border:1px solid #dfe2f0;border-radius:8px;padding:10px;font-size:11.5px;font-weight:700;color:#05125f"> Apple Pay<br><span style="font-weight:400;color:#4b527a">Instant tap</span></div></div>' +
          '<div style="background:#f7f8fd;border-radius:8px;padding:10px;font-size:12px;color:#36458a">Synced automatically into your Erpgenext general ledger</div></div>'
      },
      payroll: {
        tag: 'Explore Payroll',
        href: 'payroll.html',
        html:
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><strong style="font-size:15px;color:#05125f">November Payroll Run</strong><span style="background:#bff0c8;color:#126e3a;padding:3px 9px;border-radius:99px;font-size:11px;font-weight:700">Tax Auto-Filed ✓</span></div>' +
          '<div style="display:flex;flex-direction:column;gap:9px;font-size:12.5px">' +
          '<div style="display:flex;justify-content:space-between;padding:8px 10px;background:#f7f8fd;border-radius:6px"><span>6 Salaried &amp; Hourly Employees</span><strong>$18,420.00</strong></div>' +
          '<div style="display:flex;justify-content:space-between;padding:8px 10px;background:#f7f8fd;border-radius:6px"><span>3 Contractors (1099-NEC)</span><strong>$4,950.00</strong></div>' +
          '<div style="display:flex;justify-content:space-between;padding:8px 10px;background:#e9f1ff;border-radius:6px;color:#05125f"><span>Direct Deposit Status</span><strong>Scheduled · Nov 30</strong></div></div>'
      }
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

  // 6. Billing Toggle (Monthly / Annual) on Pricing, Receipts, Tax Readiness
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
        if (amount) amount.textContent = t.getAttribute('data-amount') || '$2,632.75';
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
