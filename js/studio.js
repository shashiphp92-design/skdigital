/* ============================================================
   SK DIGITAL — Studio Interactive Logic (js/studio.js -> js/studio.min.js)
   Zero-dependency vanilla JS, accessible & prefers-reduced-motion safe
   ============================================================ */
(function () {
  'use strict';

  const WHATSAPP_NUMBER = '917986288635';
  const MAIL_ENDPOINT = 'https://script.google.com/macros/s/AKfycbys_AsoRPg51KQ27mLMsumTTyC5o1_jgYZZfi4-T3T0AdbEvVf_AtG9O2mwlC-PCWfkaw/exec';
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const sendLeadEmail = async (payload) => {
    if (!MAIL_ENDPOINT || !/^https:\/\//.test(MAIL_ENDPOINT)) return false;
    try {
      const res = await fetch(MAIL_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow'
      });
      if (!res.ok) return false;
      const data = await res.json().catch(() => null);
      return !!(data && data.ok);
    } catch {
      return false;
    }
  };

  /* 0. Dynamic Copyright Year */
  const curYear = String(new Date().getFullYear());
  document.querySelectorAll('.sk-year').forEach((el) => {
    if (el.textContent !== curYear) el.textContent = curYear;
  });

  /* 1. Sticky Header Blur & Mobile Drawer */
  const header = document.querySelector('.sk-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const menuBtn = document.getElementById('sk-menu-toggle');
  const drawer = document.getElementById('sk-mobile-drawer');
  if (menuBtn && drawer) {
    const iconUse = menuBtn.querySelector('use');
    const setDrawerState = (open) => {
      if (open) drawer.removeAttribute('hidden');
      else drawer.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      if (iconUse) iconUse.setAttribute('href', open ? '#ic-close' : '#ic-menu');
    };
    menuBtn.addEventListener('click', () => setDrawerState(drawer.hasAttribute('hidden')));
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });
  }

  /* 2. Hero Luxury Product Showcase Mouse Parallax */
  const luxRoot = document.getElementById('sk-hero-lux');
  if (luxRoot) {
    const stageEl = luxRoot.querySelector('.sk-lux-stage');
    if (stageEl && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
      luxRoot.addEventListener('mousemove', (e) => {
        stageEl.style.animation = 'none';
        const r = luxRoot.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 7 - 4;
        const y = ((e.clientY - r.top) / r.height - 0.5) * -7 + 2.5;
        stageEl.style.transform = `rotateY(${x.toFixed(2)}deg) rotateX(${y.toFixed(2)}deg)`;
      }, { passive: true });
      luxRoot.addEventListener('mouseleave', () => {
        stageEl.style.transform = '';
        stageEl.style.animation = '';
      });
    }
  }

  /* 3. Before/After Slider Component */
  const compareBox = document.getElementById('sk-compare-box');
  if (compareBox) {
    const beforeLayer = compareBox.querySelector('.sk-compare-before');
    const divider = compareBox.querySelector('.sk-compare-divider');
    const handle = compareBox.querySelector('.sk-compare-handle');
    let pct = 50;
    const setPct = (val) => {
      pct = Math.max(5, Math.min(95, val));
      if (beforeLayer) beforeLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      if (divider) divider.style.left = pct + '%';
      if (handle) {
        handle.style.left = pct + '%';
        handle.setAttribute('aria-valuenow', String(Math.round(pct)));
      }
    };
    const updateFromClientX = (clientX) => {
      const r = compareBox.getBoundingClientRect();
      setPct(((clientX - r.left) / r.width) * 100);
    };
    let dragging = false;
    compareBox.addEventListener('pointerdown', (e) => {
      dragging = true;
      compareBox.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });
    compareBox.addEventListener('pointermove', (e) => {
      if (dragging) updateFromClientX(e.clientX);
    });
    compareBox.addEventListener('pointerup', () => { dragging = false; });
    if (handle) {
      handle.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); setPct(pct - 5); }
        if (e.key === 'ArrowRight') { e.preventDefault(); setPct(pct + 5); }
      });
    }
  }

  /* 4. Editorial Services Accordion */
  const srvAccordion = document.getElementById('sk-srv-accordion');
  if (srvAccordion) {
    const rows = [...srvAccordion.querySelectorAll('.sk-srv-row')];
    rows.forEach((row) => {
      const btn = row.querySelector('.sk-srv-trigger');
      const body = row.querySelector('.sk-srv-body');
      if (!btn || !body) return;
      btn.addEventListener('click', () => {
        const willOpen = !row.classList.contains('is-open');
        rows.forEach((r) => {
          r.classList.remove('is-open');
          const b = r.querySelector('.sk-srv-trigger');
          const p = r.querySelector('.sk-srv-body');
          if (b) b.setAttribute('aria-expanded', 'false');
          if (p) p.setAttribute('hidden', '');
        });
        if (willOpen) {
          row.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
          body.removeAttribute('hidden');
        }
      });
    });

    const srvMoreBtn = document.getElementById('sk-srv-more-btn');
    if (srvMoreBtn) {
      srvMoreBtn.addEventListener('click', () => {
        const extraRows = [...srvAccordion.querySelectorAll('.sk-srv-extra')];
        const expanded = srvMoreBtn.getAttribute('aria-expanded') === 'true';
        extraRows.forEach((r) => {
          if (expanded) r.setAttribute('hidden', '');
          else r.removeAttribute('hidden');
        });
        srvMoreBtn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        srvMoreBtn.textContent = expanded ? 'Explore All Services (12)' : 'Show Top 6 Services';
      });
    }
  }

  /* 5. Pricing Comparison Toggle */
  const cmpToggle = document.getElementById('sk-compare-toggle');
  const cmpPanel = document.getElementById('sk-compare-panel');
  if (cmpToggle && cmpPanel) {
    cmpToggle.addEventListener('click', () => {
      const hidden = cmpPanel.hasAttribute('hidden');
      if (hidden) cmpPanel.removeAttribute('hidden');
      else cmpPanel.setAttribute('hidden', '');
      cmpToggle.setAttribute('aria-expanded', String(hidden));
    });
  }

  /* 6. Scroll-Lit Process Timeline */
  const steps = [...document.querySelectorAll('.sk-process-step')];
  if (steps.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-lit');
      });
    }, { threshold: 0.25 });
    steps.forEach((s) => io.observe(s));
  }

  /* 7. Honest Free Website Audit Form (Routes via WhatsApp) */
  const auditForm = document.getElementById('sk-audit-form');
  if (auditForm) {
    auditForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('sk-audit-url');
      const err = document.getElementById('sk-audit-err');
      let raw = (input ? input.value : '').trim();
      if (!raw) {
        if (err) err.removeAttribute('hidden');
        if (input) input.focus();
        return;
      }
      if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
      try {
        const parsed = new URL(raw);
        if (!parsed.hostname.includes('.')) throw new Error('invalid');
        if (err) err.setAttribute('hidden', '');
        const msg = `Hello SK Digital, please run a Free Website Audit for my website: ${parsed.href}`;
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      } catch {
        if (err) err.removeAttribute('hidden');
        if (input) input.focus();
      }
    });
  }

  /* 8. Simplified Homepage Enquiry Form */
  const homeForm = document.getElementById('sk-home-quote-form');
  if (homeForm) {
    homeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const hp = (document.getElementById('sk-hp') || {}).value || '';
      if (hp.trim()) return;

      const name = (document.getElementById('sk-q-name').value || '').trim();
      const phone = (document.getElementById('sk-q-phone').value || '').trim();
      const service = document.getElementById('sk-q-service').value || 'Business Website';
      const details = (document.getElementById('sk-q-details').value || '').trim();
      const okBox = document.getElementById('sk-q-success');
      const errBox = document.getElementById('sk-q-error');
      const btn = document.getElementById('sk-q-submit');

      const digits = phone.replace(/\D/g, '');
      if (name.length < 2 || digits.length < 10) {
        if (okBox) okBox.setAttribute('hidden', '');
        if (errBox) {
          errBox.textContent = 'Please enter your full name and a valid 10-digit mobile / WhatsApp number.';
          errBox.removeAttribute('hidden');
        }
        return;
      }

      if (errBox) errBox.setAttribute('hidden', '');
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }

      const sent = await sendLeadEmail({
        source: 'Homepage Studio Quote Form',
        name, phone, service, details: details || 'Not specified',
        page: window.location.href
      });

      if (btn) { btn.disabled = false; btn.textContent = 'Get My Free Quote'; }

      if (sent) {
        if (okBox) {
          okBox.textContent = 'Thank you! Your enquiry has been sent to shashi@skdigital.cloud. We will reply shortly.';
          okBox.removeAttribute('hidden');
        }
        homeForm.reset();
      } else {
        const waText = `Hello SK Digital, I am ${name} (${phone}). I am interested in: ${service}.${details ? ' Details: ' + details : ''}`;
        if (okBox) {
          okBox.innerHTML = `Email relay could not confirm delivery right now. <a href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">Click here to send directly on WhatsApp</a>.`;
          okBox.removeAttribute('hidden');
        }
      }
    });
  }

  /* 9. Detailed Contact Page Form */
  const contactForm = document.getElementById('sk-contact-page-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const hp = (document.getElementById('sk-c-hp') || {}).value || '';
      if (hp.trim()) return;

      const name = (document.getElementById('sk-c-name').value || '').trim();
      const phone = (document.getElementById('sk-c-phone').value || '').trim();
      const email = (document.getElementById('sk-c-email').value || '').trim();
      const service = document.getElementById('sk-c-service').value || 'Business Website';
      const budget = document.getElementById('sk-c-budget').value || 'Not specified';
      const details = (document.getElementById('sk-c-details').value || '').trim();
      const okBox = document.getElementById('sk-c-success');
      const errBox = document.getElementById('sk-c-error');
      const btn = document.getElementById('sk-c-submit');

      const digits = phone.replace(/\D/g, '');
      const emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (name.length < 2 || digits.length < 10 || !emailOk || details.length < 5) {
        if (okBox) okBox.setAttribute('hidden', '');
        if (errBox) {
          errBox.textContent = 'Please complete your name, 10-digit phone number, project requirements (and a valid email if provided).';
          errBox.removeAttribute('hidden');
        }
        return;
      }

      if (errBox) errBox.setAttribute('hidden', '');
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }

      const sent = await sendLeadEmail({
        source: 'Contact Page Custom Project Form',
        name, phone, email, service, budget, details,
        page: window.location.href
      });

      if (btn) { btn.disabled = false; btn.textContent = 'Send Project Enquiry'; }

      if (sent) {
        if (okBox) {
          okBox.textContent = 'Thank you! Your project details were sent to shashi@skdigital.cloud. We will reply within 1–2 business hours.';
          okBox.removeAttribute('hidden');
        }
        contactForm.reset();
      } else {
        const waText = `Hello SK Digital, I am ${name} (${phone}${email ? ', ' + email : ''}). Service: ${service}, Budget: ${budget}. Details: ${details}`;
        if (okBox) {
          okBox.innerHTML = `Email relay could not confirm delivery right now. <a href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">Send directly on WhatsApp instead</a>.`;
          okBox.removeAttribute('hidden');
        }
      }
    });
  }
  /* 10. Blog Page Category Filter & Search */
  const articlesGrid = document.getElementById('articles-grid');
  if (articlesGrid) {
    const cards = [...articlesGrid.querySelectorAll('.blog-card')];
    const filterBtns = [...document.querySelectorAll('.filter-btn')];
    const searchInput = document.getElementById('blog-search');
    const countEl = document.getElementById('article-count');
    const emptyEl = document.getElementById('no-results-state');
    let activeCat = 'all';

    const applyBlogFilter = () => {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const cat = (card.getAttribute('data-category') || '').toLowerCase();
        const text = card.textContent.toLowerCase();
        const matchCat = activeCat === 'all' || cat === activeCat.toLowerCase();
        const matchQ = !q || text.includes(q);
        const show = matchCat && matchQ;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      if (countEl) countEl.textContent = `${visible} Guide${visible === 1 ? '' : 's'}`;
      if (emptyEl) {
        if (visible === 0) emptyEl.removeAttribute('hidden');
        else emptyEl.setAttribute('hidden', '');
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.getAttribute('data-filter') || 'all';
        filterBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('sk-btn-primary', on);
          b.classList.toggle('sk-btn-outline', !on);
          b.style.borderColor = on ? '' : 'rgba(255,255,255,0.2)';
          b.style.color = on ? '' : '#E2E8F0';
        });
        applyBlogFilter();
      });
    });

    if (searchInput) searchInput.addEventListener('input', applyBlogFilter);
  }
  /* 11. Desktop Smooth Trailing Ring + Dot Cursor */
  if (!reducedMotion && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'sk-cursor-dot';
    ring.className = 'sk-cursor-ring';
    dot.setAttribute('aria-hidden', 'true');
    ring.setAttribute('aria-hidden', 'true');

    let mx = -100, my = -100, rx = -100, ry = -100, active = false, rafId = 0, lastBubble = 0;
    const BUBBLE_COLORS = ['rgba(37,99,235,0.55)', 'rgba(34,211,238,0.6)', 'rgba(217,119,6,0.55)'];

    const spawnBubble = (x, y) => {
      const now = performance.now();
      if (now - lastBubble < 24) return;
      lastBubble = now;
      const b = document.createElement('span');
      const size = 4 + Math.random() * 7;
      const dx = (Math.random() - 0.5) * 26;
      const dy = (Math.random() - 0.5) * 26;
      b.className = 'sk-cursor-bubble';
      b.setAttribute('aria-hidden', 'true');
      b.style.width = size.toFixed(1) + 'px';
      b.style.height = size.toFixed(1) + 'px';
      b.style.background = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
      b.style.setProperty('--bx', (x - size / 2).toFixed(1) + 'px');
      b.style.setProperty('--by', (y - size / 2).toFixed(1) + 'px');
      b.style.setProperty('--dx', dx.toFixed(1) + 'px');
      b.style.setProperty('--dy', dy.toFixed(1) + 'px');
      document.body.appendChild(b);
      setTimeout(() => b.remove(), 760);
    };

    const tick = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
      if (Math.abs(mx - rx) > 0.2 || Math.abs(my - ry) > 0.2) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    window.addEventListener('mousemove', (e) => {
      if (!active) {
        active = true;
        document.body.appendChild(ring);
        document.body.appendChild(dot);
        rx = e.clientX;
        ry = e.clientY;
        dot.classList.add('is-visible');
        ring.classList.add('is-visible');
      }
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
      spawnBubble(mx, my);
      if (!rafId) rafId = requestAnimationFrame(tick);

      const overInteractive = e.target && e.target.closest('a,button,summary,[role="button"],input,select,textarea');
      ring.classList.toggle('is-hover', !!overInteractive);
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      dot.classList.remove('is-visible');
      ring.classList.remove('is-visible');
    });
    document.addEventListener('mouseenter', () => {
      if (active) {
        dot.classList.add('is-visible');
        ring.classList.add('is-visible');
      }
    });
  }
})();
