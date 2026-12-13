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
    $$('.cert-preview').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('img-err')) return;
        const img = btn.querySelector('img');
        if (!img) return;
        lastTrigger = btn;
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
        lbClose?.focus();
      });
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

  // 7. Resume Tabs (resume.html)
  const rtabs = $$('.rtab');
  const papers = $$('.paper');
  const dlLink = $('#rdl');
  const dlLabel = $('#rdlt');
  const printBtn = $('#print-resume');

  if (rtabs.length && papers.length) {
    const PDF_MAP = {
      py: 'assets/Akash_Raval_Python_Developer_Resume.pdf',
      web: 'assets/Akash_Raval_Web_Developer_Resume.pdf'
    };

    rtabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        rtabs.forEach((t) => t.setAttribute('aria-selected', t === tab ? 'true' : 'false'));
        const target = tab.getAttribute('aria-controls');
        papers.forEach((p) => {
          p.hidden = p.id !== target;
        });
        const key = tab.dataset.k;
        if (dlLink && PDF_MAP[key]) {
          dlLink.href = PDF_MAP[key];
          dlLink.setAttribute('download', PDF_MAP[key].split('/').pop());
        }
        if (dlLabel) {
          dlLabel.textContent = 'Download PDF (' + tab.textContent + ')';
        }
      });
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  // 8. Copy Email & Contact Form (contact.html)
  $$('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const email = 'akashraval3709@gmail.com';
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(email).then(() => toast('Email copied: ' + email));
      } else {
        toast('Email: ' + email);
      }
    });
  });

  const contactForm = $('#cf');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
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
      const mailto =
        'mailto:akashraval3709@gmail.com?subject=' +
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
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--ac)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>'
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

  function resolveMediaUrl(url) {
    if (!url) return '';
    if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
    if (url.startsWith('/api/') && HOME_API_BASE) return `${HOME_API_BASE}${url}`;
    return url;
  }

  function applyHomePayload(data) {
    if (!data) return;
    const p = data.profile;
    if (p) {
      const eb = $('#home-eyebrow');
      if (eb) eb.innerHTML = `<span class="pulse"></span>${escHtml(p.eyebrow_text)}`;
      const h1 = $('#home-h1');
      if (h1) h1.innerHTML = `${escHtml(p.hero_greeting)} <em>${escHtml(p.hero_name)}</em> ${escHtml(p.hero_tagline)}`;
      const bio = $('#home-bio');
      if (bio) bio.innerHTML = renderRichBio(p.hero_bio);
      const img = $('#home-portrait-img');
      if (img && p.portrait_image) img.src = resolveMediaUrl(p.portrait_image);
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
          (d) => `<a href="${escHtml(d.href)}" class="uiv-tactile-card reveal in">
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

  if ($('#home-eyebrow') && typeof fetch === 'function') {
    fetch(`${HOME_API_BASE}/api/home`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.profile) applyHomePayload(data);
      })
      .catch(() => {});
  }
})();
