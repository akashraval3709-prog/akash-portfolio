/* ==========================================================================
   AKASH RAVAL — PORTFOLIO INTERACTIVE ENGINE
   4-Theme Persistence · Scroll Reveal · Mobile Menu · Lightbox Zoom · Tabs
   ========================================================================== */

(function () {
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
  const root = document.documentElement;

  const THEME_NAMES = {
    light: 'Warm Editorial',
    green: 'Emerald Cyber',
    design2: 'Abyssal Teal & Ember',
    design8: 'Urban Stone & Amber'
  };

  // 1. Toast Notification
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  // 2. Theme Persistence
  function syncThemeControls() {
    const active = root.getAttribute('data-theme') || 'design2';
    $$('.theme-dot').forEach((btn) => {
      const isOn = btn.dataset.th === active;
      btn.classList.toggle('on', isOn);
      btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    });
  }

  function applyTheme(next) {
    if (!THEME_NAMES[next]) return;
    root.setAttribute('data-theme', next);
    try {
      localStorage.setItem('ar-theme', next);
    } catch (e) {}
    syncThemeControls();
  }

  try {
    const saved = localStorage.getItem('ar-theme');
    if (saved && THEME_NAMES[saved]) {
      root.setAttribute('data-theme', saved);
    } else {
      root.setAttribute('data-theme', 'design2');
    }
  } catch (e) {}

  syncThemeControls();

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.theme-dot');
    if (btn && btn.dataset.th) {
      applyTheme(btn.dataset.th);
    }
  });

  // 3. Scroll Reveal Animations (Phone, Laptop & PC)
  const reveals = $$('.reveal');
  if (reveals.length) {
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const io = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -40px 0px', threshold: 0.08 }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('in'));
    }
  }

  // 4. Mobile Drawer
  const burger = $('#burger');
  const navMenu = $('#nav-menu');
  if (burger && navMenu) {
    burger.addEventListener('click', () => {
      const open = navMenu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.textContent = open ? '✕' : '☰';
    });

    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('open') && !navMenu.contains(e.target) && !burger.contains(e.target)) {
        navMenu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        burger.textContent = '☰';
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        burger.textContent = '☰';
      }
    });
  }

  // 5. Project Category Filters, Details Modal & Admin-Ready Card Builder (projects.html)
  const TECH_COLORS = {
    Python: '#3776ab', Flask: '#06b6d4', FastAPI: '#10b981', SQLAlchemy: '#f59e0b',
    MySQL: '#0ea5e9', 'MS SQL Server': '#0284c7', HTML5: '#e44d26', CSS3: '#2965f1',
    JavaScript: '#eab308', 'C#': '#9b4f96', '.NET': '#512bd4', 'Windows Forms': '#38bdf8',
    OOP: '#22c55e', JWT: '#a855f7', Railway: '#a855f7', 'Flask Admin': '#06b6d4',
    'Responsive UI': '#22c55e', 'React Native': '#61dafb'
  };
  const STATUS_COLORS = {
    Live: '#22c55e',
    'Live on Railway': '#22c55e',
    'In Development': '#f59e0b',
    'Open Source': '#38bdf8'
  };

  function escHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, (m) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]
    ));
  }

  function buildAdminProjectCard(item) {
    const color = escHtml(item.color || 'var(--ac)');
    const title = escHtml(item.title || 'Untitled Project');
    const category = escHtml(item.category_label || item.kicker || 'Project');
    const status = escHtml(item.status || 'Live');
    const stColor = STATUS_COLORS[item.status] || '#22c55e';
    const techList = Array.isArray(item.tech) ? item.tech : [];
    const filterCats = escHtml(item.filter_cats || item.cat || 'web');
    const codeTag = escHtml(item.code_tag || techList.slice(0, 2).join(' · ') || 'Project');
    const monogram = escHtml(item.monogram || String(item.title || 'AR').replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || 'AR');

    const media = item.image
      ? `<img src="${escHtml(item.image)}" alt="${title}" loading="lazy">`
      : `<div class="pd-auto-cover" style="--pcat:${color}">
           <div class="pd-auto-top">
             <div class="pd-win-dots" aria-hidden="true"><span></span><span></span><span></span></div>
             <span class="pd-auto-code">${codeTag}</span>
           </div>
           <div class="pd-auto-mid">
             <span class="pd-auto-monogram">${monogram}</span>
             <div><strong>${title}</strong><small>${category}</small></div>
           </div>
         </div>`;

    const tagsHtml = techList.map((t) => {
      const c = TECH_COLORS[t] || 'var(--ac)';
      return `<span class="pd-tag" style="--c:${c}">${escHtml(t)}</span>`;
    }).join('');

    const btnsHtml =
      (item.live_url ? `<a class="btn primary sm" href="${escHtml(item.live_url)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>` : '') +
      (item.github_url ? `<a class="btn${item.live_url ? '' : ' primary'} sm" href="${escHtml(item.github_url)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : '');

    const detailBtn = item.id ? `<button class="btn sm" type="button" data-detail="${escHtml(item.id)}">Details →</button>` : '';

    return `<article class="card pd-card" style="--pcat:${color}" data-cat="${filterCats}">
      <div class="pd-media${item.image ? ' contain' : ''}">${media}</div>
      <div class="pd-meta-row">
        <span class="pd-cat">${category}</span>
        <span class="pd-status" style="--st:${stColor}"><span class="dot"></span>${status}</span>
      </div>
      <h3 class="pd-title">${title}</h3>
      <p class="pd-desc">${escHtml(item.summary || '')}</p>
      <div class="pd-tags">${tagsHtml}</div>
      <div class="pd-foot">
        <div class="pd-btns">${btnsHtml}</div>
        ${detailBtn}
      </div>
    </article>`;
  }

  let projectMeta = {};
  const metaNode = $('#projects-meta');
  if (metaNode) {
    try { projectMeta = JSON.parse(metaNode.textContent || '{}'); } catch (e) {}
  }

  function refreshProjectFilters() {
    const filterBtns = $$('.filter-btn');
    const filterCards = $$('[data-cat]');
    if (!filterBtns.length || !filterCards.length) return;
    filterBtns.forEach((btn) => {
      const cat = btn.dataset.filter;
      const baseLabel = btn.dataset.label || btn.textContent.replace(/\s*\(\d+\)$/, '');
      btn.dataset.label = baseLabel;
      const count = filterCards.filter((c) => cat === 'all' || (c.dataset.cat || '').split(' ').includes(cat)).length;
      btn.textContent = `${baseLabel} (${count})`;
    });
  }

  const projectsGrid = $('#projects-grid');
  window.ARProjects = {
    buildCard: buildAdminProjectCard,
    append(items, target = projectsGrid) {
      if (!target || !Array.isArray(items) || !items.length) return;
      items.forEach((item) => {
        if (item.id && item.points) {
          projectMeta[item.id] = {
            cat: item.category_label || item.kicker || 'Project',
            title: item.title,
            summary: item.summary,
            points: item.points,
            live: item.live_url || '',
            github: item.github_url || ''
          };
        }
        target.insertAdjacentHTML('beforeend', buildAdminProjectCard(item));
      });
      refreshProjectFilters();
    }
  };

  if (projectsGrid) {
    try {
      const localItems = JSON.parse(localStorage.getItem('ar-admin-projects') || '[]');
      if (Array.isArray(localItems) && localItems.length) window.ARProjects.append(localItems);
    } catch (e) {}
    const apiUrl = projectsGrid.dataset.projectsApi;
    if (apiUrl && typeof fetch === 'function') {
      fetch(apiUrl).then((r) => (r.ok ? r.json() : [])).then((data) => {
        if (Array.isArray(data) && data.length) window.ARProjects.append(data);
      }).catch(() => {});
    }
  }

  const filterBtns = $$('.filter-btn');
  if (filterBtns.length) {
    refreshProjectFilters();
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.toggle('on', b === btn));
        $$('[data-cat]').forEach((card) => {
          const match = cat === 'all' || (card.dataset.cat || '').split(' ').includes(cat);
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }

  const modalBack = $('#pd-modal-back');
  const modalClose = $('#pd-modal-close');
  let modalLastFocus = null;
  if (modalBack) {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-detail]');
      if (!trigger) return;
      const d = projectMeta[trigger.dataset.detail];
      if (!d) return;
      modalLastFocus = trigger;
      const mCat = $('#pd-modal-cat');
      const mTitle = $('#pd-modal-title');
      const mSum = $('#pd-modal-summary');
      const mPts = $('#pd-modal-points');
      const mLinks = $('#pd-modal-links');
      if (mCat) mCat.textContent = d.cat || '';
      if (mTitle) mTitle.textContent = d.title || '';
      if (mSum) mSum.textContent = d.summary || '';
      if (mPts) mPts.innerHTML = (d.points || []).map((p) => `<li>${escHtml(p)}</li>`).join('');
      if (mLinks) {
        mLinks.innerHTML =
          (d.live ? `<a class="btn primary sm" href="${escHtml(d.live)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>` : '') +
          (d.github ? `<a class="btn${d.live ? '' : ' primary'} sm" href="${escHtml(d.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : '');
      }
      modalBack.classList.add('open');
      modalBack.setAttribute('aria-hidden', 'false');
      const modalCard = modalBack.querySelector('.uiv-spicy-modal');
      if (modalCard) {
        modalCard.classList.remove('is-anim');
        void modalCard.offsetWidth;
        modalCard.classList.add('is-anim');
      }
      modalClose?.focus();
    });

    function closePdModal() {
      modalBack.classList.remove('open');
      modalBack.setAttribute('aria-hidden', 'true');
      modalBack.querySelector('.uiv-spicy-modal')?.classList.remove('is-anim');
      modalLastFocus?.focus();
    }
    modalClose?.addEventListener('click', closePdModal);
    modalBack.addEventListener('click', (e) => { if (e.target === modalBack) closePdModal(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalBack.classList.contains('open')) closePdModal();
    });
  }

  // 6. Certificate Lightbox + Zoom Toggle (certificates.html)
  const lightbox = $('#lightbox');
  const lbScroll = $('#lightbox-scroll');
  const lbImg = $('#lightbox-img');
  const lbClose = $('#lightbox-close');
  let lastTrigger = null;

  if (lightbox && lbImg && lbScroll) {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.cert-preview');
      if (!btn || btn.classList.contains('img-err')) return;
      const img = btn.querySelector('img');
      if (!img) return;
      lastTrigger = btn;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
      lbClose?.focus();
    });

    lbImg.addEventListener('click', (e) => {
      e.stopPropagation();
      lbScroll.classList.toggle('zoom');
    });

    function closeLb() {
      lightbox.classList.remove('open');
      lbScroll.classList.remove('zoom');
      document.body.style.overflow = '';
      lastTrigger?.focus();
    }

    lbClose?.addEventListener('click', closeLb);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target === lbScroll) closeLb();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLb();
    });
  }

  // 7. Resume Tabs (resume)
  const PDF_MAP = {
    py: '/assets/Akash_Raval_Python_Developer_Resume.pdf',
    web: '/assets/Akash_Raval_Web_Developer_Resume.pdf'
  };

  function activateResumeTab(tab) {
    const rtabs = $$('.rtab');
    const papers = $$('.paper');
    const dlLink = $('#rdl');
    const dlLabel = $('#rdlt');
    rtabs.forEach((t) => t.setAttribute('aria-selected', t === tab ? 'true' : 'false'));
    const target = tab.getAttribute('aria-controls');
    papers.forEach((p) => { p.hidden = p.id !== target; });
    const key = tab.dataset.k;
    const pdfHref = tab.dataset.pdf || PDF_MAP[key];
    if (dlLink && pdfHref) {
      const resolved = resolveMediaUrl(pdfHref);
      dlLink.href = resolved;
      dlLink.setAttribute('download', resolved.split('/').pop() || 'resume.pdf');
    }
    if (dlLabel) {
      dlLabel.textContent = 'Download PDF (' + tab.textContent + ')';
    }
  }

  document.addEventListener('click', (e) => {
    const tab = e.target.closest('.rtab');
    if (tab) activateResumeTab(tab);
  });

  const printBtn = $('#print-resume');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  // 8. Copy Email & Contact Form (contact.html)
  let liveContactEmail = 'akashraval3709@gmail.com';
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy-email]');
    if (!btn) return;
    e.preventDefault();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(liveContactEmail).then(() => toast('Email copied: ' + liveContactEmail));
    } else {
      toast('Email: ' + liveContactEmail);
    }
  });

  const contactForm = $('#cf');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nm = $('#n')?.value.trim();
      const em = $('#e')?.value.trim();
      const ms = $('#m')?.value.trim();
      if (!nm || !em || !ms) {
        toast('Please fill all required fields');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) {
        toast('Please enter a valid email address');
        return;
      }
      const btn = contactForm.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      try {
        const res = await fetch(`${HOME_API_BASE}/api/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: nm, email: em, message: ms }),
        });
        if (res.ok) {
          toast('Message sent! Akash will reply soon.');
          contactForm.reset();
          if (btn) btn.disabled = false;
          return;
        }
      } catch (err) {}
      if (btn) btn.disabled = false;
      const mailto =
        `mailto:${liveContactEmail}?subject=` +
        encodeURIComponent('[Portfolio] Message from ' + nm) +
        '&body=' +
        encodeURIComponent(ms + '\n\n— ' + nm + ' (' + em + ')');
      toast('Opening email client...');
      window.location.href = mailto;
    });
  }

  // 9. Dynamic Year
  const yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // 10. Home Page Live DB Sync (FastAPI + TiDB / MySQL, graceful static fallback)
  const TECH_ICONS = {
    python: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#3776AB" d="M11.9 2C7.4 2 7.7 4 7.7 4v2.1h4.3v.7H6s-3-.3-3 4.2c0 4.6 2.6 4.4 2.6 4.4h1.6v-2.1s-.1-2.6 2.5-2.6h4.2s2.4 0 2.4-2.3V4.4S16.7 2 11.9 2zm-2.3 1.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z"/><path fill="#FFD43B" d="M12.1 22c4.5 0 4.2-2 4.2-2v-2.1H12v-.7h6s3 .3 3-4.2c0-4.6-2.6-4.4-2.6-4.4h-1.6v2.1s.1 2.6-2.5 2.6h-4.2s-2.4 0-2.4 2.3v4s-.4 2.4 4.4 2.4zm2.3-1.4a.8.8 0 1 1 0-1.6.8.8 0 0 1 0-1.6z"/></svg>',
    flask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6v3l4.5 9.5A3 3 0 0 1 16.8 20H7.2a3 3 0 0 1-2.7-4.5L9 6V3z"/><path d="M6.5 14h11"/></svg>',
    fastapi: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#009688"/><path fill="#ffffff" d="M12.7 5.5 7.5 13h4.1l-.7 5.5L16.5 11h-4.1z"/></svg>',
    mysql: '<svg viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v6.5c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5V5.5"/><path d="M5 12v6.5C5 19.88 8.13 21 12 21s7-1.12 7-2.5V12"/></svg>',
    sqlalchemy: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--ac)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10L12 12l5 8H7l5-8z"/></svg>',
    docker: '<svg viewBox="0 0 24 24" fill="#0db7ed" aria-hidden="true"><path d="M13 10h2.5v2.5H13V10zm-3 0h2.5v2.5H10V10zm-3 0h2.5v2.5H7V10zm3-3h2.5v2.5H10V7zm3 0h2.5v2.5H13V7zm7.9 4.5c-.6-.4-1.8-.5-2.5-.3-.1-.9-.7-1.7-1.4-2.3l-.5-.4-.4.5c-.5.7-.6 1.8-.2 2.6.2.3.4.6.7.8-.4.2-1 .3-1.5.3H2.6l-.1.6c-.2 1.8.4 3.6 1.6 4.9 1.3 1.4 3.3 2.1 5.7 2.1 5.4 0 9.4-2.5 11.3-7 .8 0 2.4 0 3.2-1.6l.1-.2-.5-.4z"/></svg>',
    git: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#F05032" d="M21.4 11.1 12.9 2.6a1.3 1.3 0 0 0-1.8 0L9.3 4.4l2.2 2.2a1.5 1.5 0 0 1 1.9 1.9l2.1 2.1a1.5 1.5 0 1 1-.9.9l-2-2v5.1a1.5 1.5 0 1 1-1.2 0V9.4a1.5 1.5 0 0 1-.8-2L8.4 5.2l-5.8 5.9a1.3 1.3 0 0 0 0 1.8l8.5 8.5a1.3 1.3 0 0 0 1.8 0l8.5-8.5a1.3 1.3 0 0 0 0-1.8z"/></svg>',
    javascript: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4" fill="#F7DF1E"/><path fill="#111" d="M10.5 16.7c0 1.4-.8 2.1-2 2.1-.9 0-1.5-.4-1.9-1.1l1-.6c.2.4.5.7.9.7.4 0 .7-.2.7-.9v-4.6h1.3v4.4zm4.8.7c0-1.1-.6-1.6-1.9-2.1l-.4-.2c-.8-.3-1.1-.6-1.1-1.1 0-.4.3-.8.9-.8.5 0 .8.2 1.1.7l1-.7c-.5-.8-1.2-1.2-2.1-1.2-1.3 0-2.2.8-2.2 2s.7 1.7 1.9 2.2l.4.2c.8.3 1.1.6 1.1 1.1 0 .5-.5.9-1.2.9-.7 0-1.2-.3-1.5-.9l-1 .7c.5.9 1.3 1.4 2.6 1.4 1.4 0 2.4-.8 2.4-2.2z"/></svg>',
    react: '<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="2.2" fill="#38bdf8"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></svg>',
    csharp: '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="#9b4f96"/><text x="12" y="15" text-anchor="middle" fill="#fff" font-size="9" font-weight="bold" font-family="sans-serif">C#</text></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--ac)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    html5: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#E34F26" d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8z"/><path fill="#fff" d="M8.4 8h7.2l-.2 2.1H10.7l.2 2h4.3l-.4 4.2-2.8.8-2.8-.8-.2-2h2l.1.9.9.3.9-.3.1-1.3H8.9z"/></svg>',
    css3: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#264DE4" d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8z"/><path fill="#fff" d="M8.4 8h7.2l-.3 2.1h-4.7l.2 1.9h4.3l-.4 4.3-2.7.8-2.7-.8-.2-1.8h2l.1.8.8.2.8-.2.2-1.4H8.9z"/></svg>',
    github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2A10 10 0 0 0 8.8 21.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.3-3.4-1.3-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.7.4-1.1.7-1.4-2.2-.3-4.6-1.1-4.6-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.2.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.4 4.6-4.6 4.9.4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>',
    server: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><line x1="7" y1="7" x2="7.01" y2="7"/><line x1="7" y1="17" x2="7.01" y2="17"/></svg>',
    database: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v6.5c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5V5.5"/><path d="M5 12v6.5C5 19.88 8.13 21 12 21s7-1.12 7-2.5V12"/></svg>',
    layout: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="9" x2="9" y2="20"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
  };

  function renderRichBio(text) {
    return escHtml(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function safeSvg(rawSvg, fallbackKey) {
    const t = String(rawSvg || '').trim();
    if (t.startsWith('<svg') && !/<script|on\w+=/i.test(t)) return t;
    return TECH_ICONS[fallbackKey] || TECH_ICONS.code;
  }

  function getApiBase() {
    if (window.AR_API_BASE) return String(window.AR_API_BASE).replace(/\/+$/, '');
    const loc = window.location || {};
    const host = String(loc.hostname || '').toLowerCase();
    if (['5500', '5501'].includes(String(loc.port))) {
      return `${loc.protocol}//${loc.hostname}:8001`;
    }
    if (host.endsWith('akash-portfolio-cok.pages.dev') || host.endsWith('.github.io')) {
      return 'https://portfolio-admin-jmrw.onrender.com';
    }
    return '';
  }

  const HOME_API_BASE = getApiBase();

  function cleanHref(href) {
    const raw = String(href || '').trim();
    if (!raw || raw.startsWith('#') || /^(https?:|mailto:|tel:)/i.test(raw)) return raw;
    return raw
      .replace(/^\/?index\.html(?=$|#)/i, '/')
      .replace(/^\/?(about|projects|certificates|resume|contact)\.html(?=$|#)/i, '/$1');
  }

  const BUNDLED_MEDIA = new Set([
    'Screenshot-2026-12-15-080114.png',
    'Screenshot-2026-12-15-080333.png',
    'ethical-hacking-workshop-certificate.jpg',
    'generative-ai-workshop-certificate.jpg',
    'Screenshot_2026-12-14-10-25-41-31_9aa8244a10affe985b39deef72aab14a.jpg'
  ]);

  const IMAGE_META = {
    'images/Akash-studio.jpg': {
      w: 896, h: 1200,
      webpSrcset: '/images/Akash-studio-600.webp 600w, /images/Akash-studio.webp 896w',
      sizes: '(max-width: 900px) 340px, 420px'
    },
    'images/Akash.jpg': { w: 432, h: 576, webpSrcset: '/images/Akash.webp' },
    'images/CampusSync.svg': { w: 800, h: 450 },
    'images/portfolio-preview.jpg': {
      w: 1200, h: 630,
      webpSrcset: '/images/portfolio-preview-640.webp 640w, /images/portfolio-preview.webp 1200w',
      sizes: '(max-width: 900px) 344px, 540px'
    },
    'images/PizzaHouse.png': {
      w: 922, h: 444,
      webpSrcset: '/images/PizzaHouse-640.webp 640w, /images/PizzaHouse.webp 922w',
      sizes: '(max-width: 900px) 344px, 540px'
    },
    'media/Screenshot-2026-12-15-080114.png': {
      w: 1902, h: 902,
      webpSrcset: '/media/Screenshot-2026-12-15-080114-680.webp 680w, /media/Screenshot-2026-12-15-080114.webp 1902w',
      sizes: '(max-width: 900px) 344px, 540px'
    },
    'media/Screenshot-2026-12-15-080333.png': {
      w: 1917, h: 911,
      webpSrcset: '/media/Screenshot-2026-12-15-080333-680.webp 680w, /media/Screenshot-2026-12-15-080333.webp 1917w',
      sizes: '(max-width: 900px) 344px, 540px'
    },
    'media/ethical-hacking-workshop-certificate.jpg': {
      w: 1600, h: 1172,
      webpSrcset: '/media/ethical-hacking-workshop-certificate-720.webp 720w, /media/ethical-hacking-workshop-certificate.webp 1600w',
      sizes: '(max-width: 900px) 346px, 430px'
    },
    'media/generative-ai-workshop-certificate.jpg': {
      w: 1755, h: 1240,
      webpSrcset: '/media/generative-ai-workshop-certificate-720.webp 720w, /media/generative-ai-workshop-certificate.webp 1755w',
      sizes: '(max-width: 900px) 346px, 430px'
    }
  };

  function resolveMediaUrl(url) {
    if (!url) return '';
    if (url.startsWith('/api/media/')) {
      const fname = url.slice('/api/media/'.length).split('?')[0];
      if (BUNDLED_MEDIA.has(fname)) return '/media/' + fname;
      return HOME_API_BASE ? `${HOME_API_BASE}${url}` : url;
    }
    if (HOME_API_BASE && url.startsWith(HOME_API_BASE + '/api/media/')) {
      const fname = url.slice((HOME_API_BASE + '/api/media/').length).split('?')[0];
      if (BUNDLED_MEDIA.has(fname)) return '/media/' + fname;
    }
    if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
    return url.startsWith('/') ? url : '/' + url;
  }

  function buildPictureHtml(rawUrl, altText, opts = {}) {
    const resolved = resolveMediaUrl(rawUrl);
    const key = resolved.replace(/^\/+/, '');
    const meta = IMAGE_META[key] || {};
    const w = opts.width || meta.w || 1200;
    const h = opts.height || meta.h || 675;
    const attrs = [
      `src="${escHtml(resolved)}"`,
      `alt="${escHtml(altText || '')}"`,
      `width="${w}"`,
      `height="${h}"`,
      'decoding="async"'
    ];
    if (opts.lazy) attrs.push('loading="lazy"');
    if (opts.fetchpriority) attrs.push(`fetchpriority="${escHtml(opts.fetchpriority)}"`);
    if (opts.onerror) attrs.push(`onerror="${opts.onerror}"`);
    const imgTag = `<img ${attrs.join(' ')}>`;
    if (meta.webpSrcset) {
      const sizesAttr = meta.sizes ? ` sizes="${meta.sizes}"` : '';
      return `<picture><source type="image/webp" srcset="${meta.webpSrcset}"${sizesAttr}>${imgTag}</picture>`;
    }
    return imgTag;
  }

  function setImgSrcSafe(img, rawUrl) {
    if (!img || !rawUrl) return;
    const resolved = resolveMediaUrl(rawUrl);
    const pic = img.parentElement && img.parentElement.tagName === 'PICTURE' ? img.parentElement : null;
    if (pic) {
      const source = pic.querySelector('source[type="image/webp"]');
      if (source) {
        const currentFallback = img.getAttribute('src') || '';
        if (resolved !== currentFallback) {
          source.removeAttribute('srcset');
        }
      }
    }
    img.src = resolved;
  }

  function applySharedProfile(p) {
    if (!p) return;
    if (p.email) liveContactEmail = p.email;
    const digits = String(p.whatsapp_number || '').replace(/\D/g, '');
    const waHref = digits ? `https://wa.me/${digits}?text=Hi%20Akash,%20I%20saw%20your%20portfolio!` : '';
    const waDisplay = digits ? '+' + digits.slice(0, 2) + ' ' + digits.slice(2) : '';

    // Footer across all 6 pages
    const fDesc = $('.footer-desc');
    if (fDesc && p.footer_bio) fDesc.textContent = p.footer_bio;
    const fEmail = $('.footer-email');
    if (fEmail && p.email) fEmail.textContent = p.email;
    const fLoc = $('.footer-loc');
    if (fLoc && p.location_text) {
      const svg = fLoc.querySelector('svg');
      if (svg) fLoc.innerHTML = svg.outerHTML + ' ' + escHtml(p.location_text);
      else fLoc.textContent = p.location_text;
    }
    const fMailBtn = $('.footer-socials a[aria-label="Email"]');
    if (fMailBtn && p.email) fMailBtn.href = 'mailto:' + p.email;
    const fWaBtn = $('.footer-socials a[aria-label="WhatsApp"]');
    if (fWaBtn && waHref) fWaBtn.href = waHref;
    const fLiBtn = $('.footer-socials a[aria-label="LinkedIn"]');
    if (fLiBtn && p.linkedin_url) fLiBtn.href = p.linkedin_url;
    const fGhBtn = $('.footer-socials a[aria-label="GitHub"]');
    if (fGhBtn && p.github_url) fGhBtn.href = p.github_url;

    // Floating dock across all 6 pages
    const dLi = $('.uiv-ftip-wrap.is-linkedin .uiv-ftip-icon');
    if (dLi && p.linkedin_url) dLi.href = p.linkedin_url;
    const dLiImg = $('.uiv-ftip-wrap.is-linkedin .uiv-ftip-avatar img');
    if (dLiImg && p.linkedin_avatar) setImgSrcSafe(dLiImg, p.linkedin_avatar);
    const dLiName = $('.uiv-ftip-wrap.is-linkedin .uiv-ftip-name');
    if (dLiName && p.linkedin_name) dLiName.textContent = p.linkedin_name;
    const dLiHead = $('.uiv-ftip-wrap.is-linkedin .uiv-ftip-handle');
    if (dLiHead && p.linkedin_headline) dLiHead.textContent = p.linkedin_headline;
    const dLiStats = $('.uiv-ftip-wrap.is-linkedin .uiv-ftip-about');
    if (dLiStats && p.linkedin_stats) dLiStats.textContent = p.linkedin_stats;
    const dWa = $('.uiv-ftip-wrap.is-whatsapp .uiv-ftip-icon');
    if (dWa && waHref) dWa.href = waHref;
    const dWaName = $('.uiv-ftip-wrap.is-whatsapp .uiv-ftip-name');
    if (dWaName && p.linkedin_name) dWaName.textContent = p.linkedin_name;
    const dWaNum = $('.uiv-ftip-wrap.is-whatsapp .uiv-ftip-handle');
    if (dWaNum && waDisplay) dWaNum.textContent = waDisplay;
    const dWaNote = $('.uiv-ftip-wrap.is-whatsapp .uiv-ftip-about');
    if (dWaNote && p.whatsapp_note) dWaNote.textContent = p.whatsapp_note;

    // Contact page links if present
    const contactWrap = $('.contact-links');
    if (contactWrap) {
      const emBadge = contactWrap.querySelector('[data-social="email"]');
      if (emBadge && p.email) emBadge.href = 'mailto:' + p.email;
      const emMain = contactWrap.querySelector('.contact-link-main[href^="mailto:"]');
      if (emMain && p.email) {
        emMain.href = 'mailto:' + p.email;
        const st = emMain.querySelector('strong');
        if (st) st.textContent = p.email;
      }
      const waCard = contactWrap.querySelector('a[href^="https://wa.me/"]');
      if (waCard && waHref) {
        waCard.href = waHref;
        const st = waCard.querySelector('strong');
        if (st && waDisplay) st.textContent = waDisplay;
      }
      const liCard = contactWrap.querySelector('a[href*="linkedin.com"]');
      if (liCard && p.linkedin_url) {
        liCard.href = p.linkedin_url;
        const slug = p.linkedin_url.replace(/\/+$/, '').split('/').pop();
        const st = liCard.querySelector('strong');
        if (st && slug) st.textContent = slug;
      }
      const ghCard = contactWrap.querySelector('a[href*="github.com"]');
      if (ghCard && p.github_url) {
        ghCard.href = p.github_url;
        const slug = p.github_url.replace(/\/+$/, '').split('/').pop();
        const st = ghCard.querySelector('strong');
        if (st && slug) st.textContent = slug;
      }
    }
  }

  function applyAboutPayload(data) {
    if (!data) return;
    const ab = data.profile;
    if (ab) {
      const abImg = $('.about-editorial .portrait-frame img');
      if (abImg && ab.portrait_image) setImgSrcSafe(abImg, ab.portrait_image);
      const capName = $('.about-editorial .portrait-cap-row strong');
      if (capName) capName.textContent = ab.card_name;
      const capBadge = $('.about-editorial .portrait-cap-row span');
      if (capBadge) capBadge.textContent = ab.card_badge;
      const capSub = $('.about-editorial .portrait-cap-sub');
      if (capSub) capSub.textContent = ab.card_subtitle;
      const ps = $$('.about-copy > p');
      if (ps[0]) ps[0].textContent = ab.lead_paragraph;
      if (ps[1]) ps[1].innerHTML = renderRichBio(ab.body_paragraph_1);
      if (ps[2]) ps[2].innerHTML = renderRichBio(ab.body_paragraph_2);
    }

    const pillarsRow = $('.pillars-row');
    if (pillarsRow && Array.isArray(data.pillars) && data.pillars.length) {
      pillarsRow.innerHTML = data.pillars
        .map((p) => `
          <a class="uiv-corner-card" href="${escHtml(cleanHref(p.href || '#skills'))}">
            <span class="uiv-corner-kicker">${escHtml(p.kicker)}</span>
            <p class="uiv-corner-title">${escHtml(p.title)}</p>
            <p class="uiv-corner-desc">${escHtml(p.description)}</p>
            <div class="uiv-go-corner" aria-hidden="true"><div class="uiv-go-arrow">→</div></div>
          </a>`)
        .join('');
    }

    const skillsGrid = $('.skills-grid');
    if (skillsGrid && Array.isArray(data.skill_categories) && data.skill_categories.length) {
      const catCardsHtml = data.skill_categories
        .map((cat) => {
          const classes = ['card', 'sd-mix-card'];
          if (cat.is_wide) classes.push('w2');
          if (cat.is_primary) classes.push('is-primary');
          const catIcon = TECH_ICONS[cat.icon_key] || TECH_ICONS.code;
          const tagsHtml = (cat.tags || [])
            .map((t) => {
              const hasSvg = (t.icon_key && t.icon_key !== 'custom' && TECH_ICONS[t.icon_key]) || (t.custom_svg && t.custom_svg.trim().startsWith('<svg'));
              const cls = hasSvg ? 'sd-tag is-core' : 'sd-tag has-dot';
              const ico = hasSvg ? safeSvg(t.custom_svg, t.icon_key) : '';
              return `<span class="${cls}" style="--c:${escHtml(t.color || '#3776ab')}">${ico}${escHtml(t.name)}</span>`;
            })
            .join('');
          return `
            <div class="${classes.join(' ')}" style="--cat:${escHtml(cat.accent_color || '#3776ab')}">
              <div>
                <div class="sd-head-1">
                  <div class="sd-title-wrap">
                    <span class="sd-ico" aria-hidden="true">${catIcon}</span>
                    <h3>${escHtml(cat.name)}</h3>
                  </div>
                  ${cat.subtitle ? `<span class="sd-subpill">${escHtml(cat.subtitle)}</span>` : ''}
                </div>
                <div class="tags">${tagsHtml}</div>
              </div>
              ${cat.used_in_text ? `<div class="sd-used"><b>${escHtml(cat.used_in_text.split('→')[0] || 'Used in')}→</b>${escHtml(cat.used_in_text.split('→').slice(1).join('→'))}</div>` : ''}
            </div>`;
        })
        .join('');

      const expTagsHtml = (ab?.exploring_tags || [])
        .map((tag) => `<span class="sd-tag has-dot" style="--c:${TECH_COLORS[tag] || '#22d3ee'}">${escHtml(tag)}</span>`)
        .join('');
      const starHtml = ab
        ? `<div class="w3 uiv-star-card reveal in">
            <div class="uiv-stars-stage" aria-hidden="true">
              <div class="uiv-stars-1"></div><div class="uiv-stars-2"></div><div class="uiv-stars-3"></div>
            </div>
            <div class="uiv-star-body">
              <div class="sd-exploring-head">
                <span class="sd-exploring-kicker"><span class="dot"></span>${escHtml(ab.exploring_kicker)}</span>
                <h3>${escHtml(ab.exploring_title)}</h3>
              </div>
              <div class="tags">${expTagsHtml}</div>
            </div>
          </div>`
        : '';
      skillsGrid.innerHTML = catCardsHtml + starHtml;
    }

    const timeline = $('.timeline');
    if (timeline && Array.isArray(data.experiences) && data.experiences.length) {
      timeline.innerHTML = data.experiences
        .map((ex) => {
          const swipeCls = ex.swipe_style === 'right' ? 'uiv-swipe-right' : 'uiv-swipe-top';
          const bullets = (ex.bullets || []).map((b) => `<li>${escHtml(b)}</li>`).join('');
          return `
            <div class="card tl-card ${swipeCls} reveal in" tabindex="0">
              <span class="tl-period">${escHtml(ex.period)}</span>
              <h3>${escHtml(ex.title)}</h3>
              <p class="tl-org">${escHtml(ex.organization)}</p>
              <ul class="tl-list">${bullets}</ul>
            </div>`;
        })
        .join('');
    }
  }

  function applyProjectsPayload(data) {
    if (!data) return;
    if (Array.isArray(data.projects) && data.projects.length) {
      const flag = data.projects.find((p) => p.is_flagship);
      const gridItems = data.projects.filter((p) => p !== flag);
      const flagEl = $('.pd-flagship');
      if (flagEl) {
        if (flag) {
          flagEl.style.display = '';
          flagEl.setAttribute('data-cat', flag.filter_cats || 'backend web');
          const tagsHtml = (flag.tags || []).map((t) => `<span class="pd-tag" style="--c:${TECH_COLORS[t] || 'var(--ac)'}">${escHtml(t)}</span>`).join('');
          const btnsHtml =
            (flag.live_url ? `<a class="btn primary sm" href="${escHtml(flag.live_url)}" target="_blank" rel="noopener noreferrer">${escHtml(flag.live_label || 'Live Demo ↗')}</a>` : '') +
            (flag.github_url ? `<a class="btn sm" href="${escHtml(flag.github_url)}" target="_blank" rel="noopener noreferrer">${escHtml(flag.github_label || 'GitHub Repository ↗')}</a>` : '');
          flagEl.innerHTML = `
            <div class="pd-flagship-grid">
              <div class="pd-media contain" style="background:#0b1120;">
                ${buildPictureHtml(flag.image_url || 'images/CampusSync.svg', `${flag.title} — ${flag.category_label || 'Featured Project'}`, { width: 800, height: 450, lazy: false, fetchpriority: 'high' })}
              </div>
              <div style="display:flex;flex-direction:column;gap:12px;">
                <div class="pd-meta-row">
                  <span class="pd-cat">${escHtml(flag.category_label)}</span>
                  <span class="pd-status" style="--st:${escHtml(flag.status_color || '#22c55e')}"><span class="dot"></span>${escHtml(flag.status_text)}</span>
                </div>
                <h2 class="serif" style="font-size:28px;line-height:1.15;">${escHtml(flag.title)}</h2>
                <p class="pd-desc">${escHtml(flag.description)}</p>
                <div class="pd-tags">${tagsHtml}</div>
                <div class="pd-foot">
                  <div class="pd-btns">${btnsHtml}</div>
                  <button class="btn sm" type="button" data-detail="${escHtml(flag.slug)}">Details →</button>
                </div>
              </div>
            </div>`;
        } else {
          flagEl.style.display = 'none';
        }
      }

      if (projectsGrid) {
        projectsGrid.innerHTML = gridItems
          .map((p) => {
            const media = p.image_url
              ? buildPictureHtml(p.image_url, `${p.title} — ${p.category_label || 'Project'}`, { lazy: true })
              : `<div class="pd-auto-cover" style="--pcat:${escHtml(p.accent_color || '#10b981')}">
                   <div class="pd-auto-top"><div class="pd-win-dots" aria-hidden="true"><span></span><span></span><span></span></div><span class="pd-auto-code">${escHtml(p.cover_code_tag || (p.tags || []).slice(0, 2).join(' · '))}</span></div>
                   <div class="pd-auto-mid"><span class="pd-auto-monogram">${escHtml(p.cover_monogram || 'AR')}</span><div><strong>${escHtml(p.title)}</strong><small>${escHtml(p.category_label)}</small></div></div>
                 </div>`;
            const tagsHtml = (p.tags || []).map((t) => `<span class="pd-tag" style="--c:${TECH_COLORS[t] || 'var(--ac)'}">${escHtml(t)}</span>`).join('');
            const btnsHtml =
              (p.live_url ? `<a class="btn primary sm" href="${escHtml(p.live_url)}" target="_blank" rel="noopener noreferrer">${escHtml(p.live_label || 'Live Demo ↗')}</a>` : '') +
              (p.github_url ? `<a class="btn${p.live_url ? '' : ' primary'} sm" href="${escHtml(p.github_url)}" target="_blank" rel="noopener noreferrer">${escHtml(p.github_label || 'GitHub ↗')}</a>` : '');
            return `<article class="card pd-card reveal in" style="--pcat:${escHtml(p.accent_color || '#c84b3c')}" data-cat="${escHtml(p.filter_cats || 'web')}">
              <div class="pd-media${p.image_url ? ' contain' : ''}">${media}</div>
              <div class="pd-meta-row">
                <span class="pd-cat">${escHtml(p.category_label)}</span>
                <span class="pd-status" style="--st:${escHtml(p.status_color || '#22c55e')}"><span class="dot"></span>${escHtml(p.status_text)}</span>
              </div>
              <h3 class="pd-title">${escHtml(p.title)}</h3>
              <p class="pd-desc">${escHtml(p.description)}</p>
              <div class="pd-tags">${tagsHtml}</div>
              <div class="pd-foot">
                <div class="pd-btns">${btnsHtml}</div>
                <button class="btn sm" type="button" data-detail="${escHtml(p.slug)}">Details →</button>
              </div>
            </article>`;
          })
          .join('');
      }

      data.projects.forEach((p) => {
        projectMeta[p.slug] = {
          cat: p.category_label,
          title: p.title,
          summary: p.summary || p.description,
          points: p.points || [],
          live: p.live_url || '',
          github: p.github_url || '',
        };
      });
      refreshProjectFilters();
    }

    const reposGrid = $('.repos-grid');
    if (reposGrid && Array.isArray(data.github_repos) && data.github_repos.length) {
      reposGrid.innerHTML = data.github_repos
        .map((r) => `
          <a class="card repo-card" href="${escHtml(r.repo_url)}" target="_blank" rel="noopener noreferrer">
            <div><b>${escHtml(r.name)}</b><p>${escHtml(r.description)}</p></div>
            <span class="repo-lang">${escHtml(r.language_label)}</span>
          </a>`)
        .join('');
    }
  }

  function applyCertificatesPayload(data) {
    const grid = $('.certs-grid');
    if (!grid || !data || !Array.isArray(data.certificates) || !data.certificates.length) return;
    grid.innerHTML = data.certificates
      .map((c, idx) => {
        const tagsHtml = (c.tags || []).map((t) => `<span class="tag">${escHtml(t)}</span>`).join('');
        const picHtml = buildPictureHtml(c.image_url, `Certificate of Participation for ${c.title} by ${c.issuer}`, {
          lazy: idx > 0,
          fetchpriority: idx === 0 ? 'high' : '',
          onerror: "this.closest('.cert-preview').classList.add('img-err')"
        });
        return `
          <article class="card cert-card reveal in">
            <button class="cert-preview" type="button" aria-label="Tap to enlarge — ${escHtml(c.title)} certificate">
              ${picHtml}
              <span class="cert-zoom-tag">Tap to enlarge</span>
              <span class="cert-offline-note">Certificate photo loads here when online / deployed.</span>
            </button>
            <div>
              <span class="eyebrow" style="margin-bottom:10px;">${escHtml(c.eyebrow)}</span>
              <h2 class="serif" style="font-size:26px;margin-bottom:8px;">${escHtml(c.title)}</h2>
              <ul class="cert-meta">
                <li><b>Issued by</b> ${escHtml(c.issuer)}</li>
                <li><b>Date</b> ${escHtml(c.date_text)}</li>
                ${c.location_text ? `<li><b>Location</b> ${escHtml(c.location_text)}</li>` : ''}
                ${c.format_text ? `<li><b>Format</b> ${escHtml(c.format_text)}</li>` : ''}
              </ul>
              <div class="tags" style="margin-bottom:20px;">${tagsHtml}</div>
              ${c.credential_url ? `<a class="btn primary sm" href="${escHtml(c.credential_url)}" target="_blank" rel="noopener noreferrer">${escHtml(c.credential_label || 'View Certificate ↗')}</a>` : ''}
            </div>
          </article>`;
      })
      .join('');
  }

  function applyResumesPayload(data) {
    const tabsEl = $('.rtabs');
    const wrapEl = $('#resume-papers-wrap');
    if (!tabsEl || !wrapEl || !data || !Array.isArray(data.resumes) || !data.resumes.length) return;
    tabsEl.innerHTML = data.resumes
      .map((r, idx) => `<button class="rtab" id="rt-${escHtml(r.tab_key)}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" aria-controls="rv-${escHtml(r.tab_key)}" data-k="${escHtml(r.tab_key)}" data-pdf="${escHtml(r.pdf_url || '')}" type="button">${escHtml(r.tab_label)}</button>`)
      .join('');
    wrapEl.innerHTML = data.resumes
      .map((r, idx) => {
        const skillsHtml = (r.skills_lines || []).map((line) => {
          const colonIdx = line.indexOf(':');
          if (colonIdx > 0 && colonIdx < 28) {
            return `<p><b>${escHtml(line.slice(0, colonIdx + 1))}</b>${escHtml(line.slice(colonIdx + 1))}</p>`;
          }
          return `<p>${escHtml(line)}</p>`;
        }).join('');
        const projsHtml = (r.projects || []).map((pr) => `
          <p><b>${escHtml(pr.heading)}</b></p>
          <ul>${(pr.bullets || []).map((b) => `<li>${escHtml(b)}</li>`).join('')}</ul>`).join('');
        const certsHtml = (r.certifications || []).map((c) => `<li>${escHtml(c)}</li>`).join('');
        return `
          <article class="paper reveal in" id="rv-${escHtml(r.tab_key)}" role="tabpanel" aria-labelledby="rt-${escHtml(r.tab_key)}"${idx === 0 ? '' : ' hidden'}>
            <div class="paper-head">
              <h2>${escHtml(r.full_name)}</h2>
              <p class="paper-role">${escHtml(r.role_headline)}</p>
              <p class="paper-line">${escHtml(r.contact_line)}</p>
              <p class="paper-line">
                ${r.github_url ? `GitHub: <a href="${escHtml(r.github_url)}" target="_blank" rel="noopener noreferrer">${escHtml(r.github_url.replace(/^https?:\/\//, ''))}</a>` : ''}
                ${r.github_url && r.linkedin_url ? ' | ' : ''}
                ${r.linkedin_url ? `LinkedIn: <a href="${escHtml(r.linkedin_url)}" target="_blank" rel="noopener noreferrer">${escHtml(r.linkedin_url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>` : ''}
              </p>
            </div>
            <div class="paper-sec"><h3>Professional Summary</h3><p>${escHtml(r.summary_text)}</p></div>
            <div class="paper-sec"><h3>Technical Skills</h3>${skillsHtml}</div>
            <div class="paper-sec"><h3>Education</h3><p><b>${escHtml(r.education_title)}</b></p><p>${escHtml(r.education_org)}</p></div>
            <div class="paper-sec"><h3>Projects</h3>${projsHtml}</div>
            <div class="paper-sec"><h3>Workshops &amp; Certifications</h3><ul>${certsHtml}</ul></div>
          </article>`;
      })
      .join('');
    const firstTab = tabsEl.querySelector('.rtab');
    if (firstTab) activateResumeTab(firstTab);
  }

  function applyHomePayload(data) {
    if (!data) return;
    const p = data.profile;
    if (p) {
      applySharedProfile(p);
      const eb = $('#home-eyebrow');
      if (eb) eb.innerHTML = `<span class="pulse"></span>${escHtml(p.eyebrow_text)}`;
      const h1 = $('#home-h1');
      if (h1) h1.innerHTML = `${escHtml(p.hero_greeting)} <em>${escHtml(p.hero_name)}</em> ${escHtml(p.hero_tagline)}`;
      const bio = $('#home-bio');
      if (bio) bio.innerHTML = renderRichBio(p.hero_bio);
      const img = $('#home-portrait-img');
      if (img && p.portrait_image) setImgSrcSafe(img, p.portrait_image);
      const cn = $('#home-card-name');
      if (cn) cn.textContent = p.card_name;
      const cl = $('#home-card-loc');
      if (cl) cl.textContent = p.card_location;
      const cb = $('#home-card-badge');
      if (cb) {
        cb.innerHTML = (p.badge_live ? '<span class="pulse"></span>' : '') + escHtml(p.badge_text);
      }
      const cfl = $('#home-code-label');
      if (cfl) cfl.textContent = p.code_focus_label;
      const cft = $('#home-code-focus');
      if (cft) cft.textContent = p.code_focus_text;
      const cst = $('#home-code-status');
      if (cst) cst.textContent = p.code_status_text;

      const fb = $('#home-footer-bio');
      if (fb) fb.textContent = p.footer_bio;
      const fe = $('#home-footer-email');
      if (fe && p.email) fe.href = 'mailto:' + p.email;
      const fet = $('#home-footer-email-text');
      if (fet) fet.textContent = p.email;
      const fl = $('#home-footer-loc span');
      if (fl) fl.textContent = p.location_text;
      const digits = String(p.whatsapp_number || '').replace(/\D/g, '');
      const waHref = `https://wa.me/${digits}?text=Hi%20Akash,%20I%20saw%20your%20portfolio!`;
      const fwa = $('#home-footer-wa');
      if (fwa && digits) fwa.href = waHref;
      const fli = $('#home-footer-li');
      if (fli && p.linkedin_url) fli.href = p.linkedin_url;
      const fgh = $('#home-footer-gh');
      if (fgh && p.github_url) fgh.href = p.github_url;

      const dli = $('#home-dock-li-link');
      if (dli && p.linkedin_url) dli.href = p.linkedin_url;
      const dlih = $('#home-dock-li-head');
      if (dlih) dlih.textContent = p.linkedin_headline;
      const dlis = $('#home-dock-li-stats');
      if (dlis) dlis.textContent = p.linkedin_stats;
      const dwa = $('#home-dock-wa-link');
      if (dwa && digits) dwa.href = waHref;
      const dwan = $('#home-dock-wa-num');
      if (dwan && digits) dwan.textContent = '+' + digits.slice(0, 2) + ' ' + digits.slice(2);
    }

    const techStrip = $('#home-tech-strip');
    if (techStrip && Array.isArray(data.tech_items) && data.tech_items.length) {
      techStrip.innerHTML = data.tech_items
        .map((t) => `<span class="hero-tech-item">${safeSvg(t.custom_svg, t.icon_key)} ${escHtml(t.name)}</span>`)
        .join('<span class="hero-tech-sep" aria-hidden="true">|</span>');
    }

    const ledger = $('#home-ledger');
    if (ledger && Array.isArray(data.stats) && data.stats.length) {
      ledger.innerHTML = data.stats
        .map((s) => `<div><b>${escHtml(s.value_text)}</b><span>${escHtml(s.label_text)}</span></div>`)
        .join('');
    }

    const dirGrid = $('#home-directory-grid');
    if (dirGrid && Array.isArray(data.directory_cards) && data.directory_cards.length) {
      dirGrid.innerHTML = data.directory_cards
        .map(
          (d) => `<a href="${escHtml(cleanHref(d.href))}" class="uiv-tactile-card reveal in">
            <div class="uiv-tactile-overlay"></div>
            <div class="uiv-tactile-inner">
              <div>
                <span class="sec-index">${escHtml(d.kicker)}</span>
                <h3>${escHtml(d.title)}</h3>
                <p>${escHtml(d.description)}</p>
              </div>
              <span class="overview-link">${escHtml(d.link_text)}</span>
            </div>
          </a>`
        )
        .join('');
    }

    const flagCard = $('#home-flagship-card');
    const flag = data.flagship;
    if (flagCard && flag) {
      const fHead = $('#home-flagship-sec-title');
      if (fHead) {
        fHead.innerHTML = `${escHtml(flag.section_title_prefix || 'Flagship Project:')} <em>${escHtml(flag.section_title_em || '')}</em>`;
      }
      const tagsHtml = (flag.tags || [])
        .map((tag) => `<span class="tag" style="--c:${TECH_COLORS[tag] || 'var(--ac)'}">${escHtml(tag)}</span>`)
        .join('');
      const btns =
        (flag.live_url ? `<a href="${escHtml(flag.live_url)}" target="_blank" rel="noopener noreferrer" class="btn primary sm">Live Demo ↗</a>` : '') +
        (flag.github_url ? `<a href="${escHtml(flag.github_url)}" target="_blank" rel="noopener noreferrer" class="btn sm">GitHub ↗</a>` : '');
      flagCard.innerHTML = `
        <div class="project-shot">
          <img src="${escHtml(resolveMediaUrl(flag.image_url))}" alt="${escHtml(flag.title)}" width="800" height="450" loading="lazy">
        </div>
        <div>
          <span class="eyebrow" style="margin-bottom:12px;">${escHtml(flag.kicker)}</span>
          <h3 class="serif" style="font-size:28px;line-height:1.18;margin-bottom:10px;">${escHtml(flag.title)}</h3>
          <p style="color:var(--tx-soft);font-size:15px;margin-bottom:16px;">${escHtml(flag.description)}</p>
          <div class="tags" style="margin-bottom:20px;">${tagsHtml}</div>
          <div class="hero-actions">${btns}</div>
        </div>`;
    }
  }

  function retryPendingMediaImages() {
    if (!HOME_API_BASE) return;
    const prefix = `${HOME_API_BASE}/api/media/`;
    $$('img').forEach((img) => {
      const targetUrl = img.dataset.apiMedia || (img.src && img.src.startsWith(prefix) ? img.src : '');
      if (!targetUrl) return;
      if (!img.complete || img.naturalWidth === 0) {
        img.closest('.cert-preview')?.classList.remove('img-err');
        fetchAndCacheMedia(targetUrl, img);
      }
    });
  }

  async function fetchAndCacheMedia(url, imgEl) {
    if (!url || typeof fetch !== 'function') return;
    try {
      const cache = 'caches' in window ? await caches.open('ar-media-v1') : null;
      if (cache) {
        const hit = await cache.match(url);
        if (hit && imgEl && !imgEl.dataset.swrApplied) {
          const blob = await hit.blob();
          if (blob.size > 0) {
            imgEl.dataset.swrApplied = '1';
            imgEl.closest('.cert-preview')?.classList.remove('img-err');
            imgEl.src = URL.createObjectURL(blob);
          }
        }
      }
      const res = await fetch(url, { mode: 'cors', cache: 'no-cache' });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || !ct.startsWith('image/')) return;
      const clone = res.clone();
      if (cache) await cache.put(url, clone);
      if (imgEl && (!imgEl.complete || imgEl.naturalWidth === 0 || !imgEl.dataset.swrLive)) {
        const blob = await res.blob();
        if (blob.size > 0) {
          imgEl.dataset.swrLive = '1';
          imgEl.closest('.cert-preview')?.classList.remove('img-err');
          imgEl.src = URL.createObjectURL(blob);
        }
      }
    } catch (e) {}
  }

  function hydrateMediaCacheInDom() {
    if (!HOME_API_BASE) return;
    const prefix = `${HOME_API_BASE}/api/media/`;
    $$('img').forEach((img) => {
      const rawSrc = img.getAttribute('src') || '';
      if (rawSrc.startsWith(prefix)) {
        img.dataset.apiMedia = rawSrc;
        fetchAndCacheMedia(rawSrc, img);
      }
    });
  }

  let snapshotPromise = null;
  function getPublishedSnapshot() {
    if (snapshotPromise) return snapshotPromise;
    if (typeof fetch !== 'function') return Promise.resolve(null);
    snapshotPromise = fetch('/data/portfolio.json', { cache: 'no-cache' })
      .then((res) => {
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!res.ok || (!ct.includes('application/json') && !ct.includes('text/plain'))) return null;
        return res.json();
      })
      .catch(() => null);
    return snapshotPromise;
  }

  function hydrateWithCache(cacheKey, endpoint, applyFn, isValidFn) {
    const storageKey = 'ar-swr:' + cacheKey;
    let lastJson = '';
    let cachedTs = 0;
    let cachedSource = '';

    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        const cachedData = parsed && parsed.data !== undefined ? parsed.data : null;
        if (cachedData && (!isValidFn || isValidFn(cachedData))) {
          lastJson = JSON.stringify(cachedData);
          cachedTs = Number(parsed.ts || 0);
          cachedSource = String(parsed.source || '');
          applyFn(cachedData);
          hydrateMediaCacheInDom();
        }
      }
    } catch (e) {}

    if (typeof fetch !== 'function') return;

    // Tier 2 (~40ms Cloudflare Pages CDN, zero Render sleep dependency)
    getPublishedSnapshot().then((snap) => {
      if (!snap || !snap[cacheKey]) return;
      const snapData = snap[cacheKey];
      const snapTs = Number(snap.published_at || 0);
      if (isValidFn && !isValidFn(snapData)) return;
      if (cachedSource === 'live' && cachedTs > snapTs) return;
      const snapJson = JSON.stringify(snapData);
      try {
        localStorage.setItem(storageKey, JSON.stringify({ ts: snapTs || Date.now(), source: 'snapshot', data: snapData }));
      } catch (e) {}
      if (snapJson !== lastJson) {
        lastJson = snapJson;
        cachedTs = snapTs;
        cachedSource = 'snapshot';
        applyFn(snapData);
        hydrateMediaCacheInDom();
      }
    });

    // Tier 3 (Background Render TiDB Live Sync)
    const url = `${HOME_API_BASE}${endpoint}`;
    const delays = [0, 4500, 10000, 18000];
    let attempt = 0;

    function pullFresh() {
      fetch(url, { cache: 'no-store' })
        .then((res) => {
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (!res.ok || !ct.includes('application/json')) throw new Error('wake-retry');
          return res.json();
        })
        .then((data) => {
          if (!data || (isValidFn && !isValidFn(data))) return;
          const nextJson = JSON.stringify(data);
          try {
            localStorage.setItem(storageKey, JSON.stringify({ ts: Date.now(), source: 'live', data }));
          } catch (e) {}
          if (nextJson !== lastJson) {
            lastJson = nextJson;
            applyFn(data);
            hydrateMediaCacheInDom();
          } else {
            retryPendingMediaImages();
          }
        })
        .catch(() => {
          attempt += 1;
          if (attempt < delays.length) {
            setTimeout(pullFresh, delays[attempt]);
          }
        });
    }

    pullFresh();
  }

  if (typeof fetch === 'function') {
    if ($('#home-eyebrow')) {
      hydrateWithCache('home', '/api/home', applyHomePayload, (d) => Boolean(d && d.profile));
    } else {
      hydrateWithCache('site', '/api/site', (d) => applySharedProfile(d.profile), (d) => Boolean(d && d.profile));

      if ($('.about-editorial')) {
        hydrateWithCache('about', '/api/about', applyAboutPayload, (d) => Boolean(d && d.profile));
      }
      if ($('#projects-grid')) {
        hydrateWithCache('projects', '/api/projects', applyProjectsPayload, (d) => Boolean(d && Array.isArray(d.projects)));
      }
      if ($('.certs-grid')) {
        hydrateWithCache('certificates', '/api/certificates', applyCertificatesPayload, (d) => Boolean(d && Array.isArray(d.certificates)));
      }
      if ($('#resume-papers-wrap')) {
        hydrateWithCache('resumes', '/api/resumes', applyResumesPayload, (d) => Boolean(d && Array.isArray(d.resumes)));
      }
    }
  }
})();
