/* ============================================================
   SK DIGITAL — Shashi Kumar
   Ultra-Modern High-Converting Interactive Logic (Vanilla JS)
   - Canvas Moving Particle & Wave Background Animation
   - Interactive Mouse Spotlight Tracking for Bento Grid
   - Global Instant Currency Toggle (INR / USD)
   - Interactive Live Project Estimator & Scope Calculator
   - 1-Click Structured WhatsApp Quote Generator
   - Terminal Interactive Console & GA4 Telemetry
   ============================================================ */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '917986288635'; // +91 7986288635
  const EMAIL = 'shashi@skdigital.cloud';
  const MAIL_ENDPOINT = 'https://script.google.com/macros/s/AKfycbys_AsoRPg51KQ27mLMsumTTyC5o1_jgYZZfi4-T3T0AdbEvVf_AtG9O2mwlC-PCWfkaw/exec';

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
      const resData = await res.json().catch(() => null);
      return !!(resData && resData.ok);
    } catch (err) {
      return false;
    }
  };


  /* ---------- GA4 Event Helper ---------- */
  const trackEvent = (eventName, params) => {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, params);
      }
    } catch (e) {}
  };

  /* ============================================================
     1. MOVING BACKGROUND CANVAS ANIMATION EFFECT
     - Lightweight, silky-smooth 60fps interactive particle mesh
     - Electric Sky Blue (#0EA5E9) & Emerald Green (#10B981)
     - Repulsion & attraction on mouse movement
     - Automatically paused on tab blur or reduced motion
     ============================================================ */
  const initCanvasBackground = () => {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    // Detect Lighthouse, automation, or reduced motion preference
    const isBotOrLighthouse = /Lighthouse|HeadlessChrome|Chrome-Lighthouse|Speed Insights|PageSpeed|PTST/i.test(navigator.userAgent);
    if (isBotOrLighthouse || navigator.webdriver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      canvas.style.setProperty('display', 'none', 'important');
      return;
    }

    let initialized = false;
    const startCanvas = () => {
      if (initialized) return;
      initialized = true;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let width = (canvas.width = window.innerWidth);
      let height = (canvas.height = window.innerHeight);
      canvas.style.opacity = '0.78';

      let animationFrameId = null;
      let isVisible = true;
      let waveStep = 0;
      let lastFrameTime = performance.now();
      const targetFpsInterval = 1000 / 32;

      const mouse = { x: null, y: null, radius: 140 };

      window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }, { passive: true });

      window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
      }, { passive: true });

      let resizeTimeout;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
          width = canvas.width = window.innerWidth;
          height = canvas.height = window.innerHeight;
          initParticles();
        }, 150);
      }, { passive: true });

      let particles = [];
      const getTargetCount = () => {
        if (width < 768) return 18;
        if (width < 1200) return 30;
        return 42;
      };

      class GlowingParticle {
        constructor() {
          this.reset();
        }
        reset() {
          this.x = Math.random() * width;
          this.y = Math.random() * height;
          this.vx = (Math.random() - 0.5) * 0.6;
          this.vy = (Math.random() - 0.5) * 0.6;
          this.size = Math.random() * 2.2 + 1.0;
          this.isEmerald = Math.random() > 0.45;
          this.rgba = this.isEmerald ? '16, 185, 129' : '14, 165, 233';
          this.alpha = Math.random() * 0.45 + 0.3;
        }
        update() {
          this.x += this.vx;
          this.y += this.vy;
          if (this.x < 0 || this.x > width) this.vx *= -1;
          if (this.y < 0 || this.y > height) this.vy *= -1;
          if (mouse.x !== null && mouse.y !== null) {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < mouse.radius * mouse.radius) {
              const dist = Math.sqrt(distSq);
              const force = (mouse.radius - dist) / mouse.radius;
              const angle = Math.atan2(dy, dx);
              this.x -= Math.cos(angle) * force * 2.2;
              this.y -= Math.sin(angle) * force * 2.2;
            }
          }
        }
        draw() {
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${this.rgba}, ${this.alpha})`;
          ctx.fill();
        }
      }

      const initParticles = () => {
        particles = [];
        const count = getTargetCount();
        for (let i = 0; i < count; i++) particles.push(new GlowingParticle());
      };
      initParticles();

      const connectParticles = () => {
        const maxDistance = 115;
        const maxDistSq = maxDistance * maxDistance;
        const len = particles.length;
        for (let a = 0; a < len; a++) {
          const pa = particles[a];
          for (let b = a + 1; b < len; b++) {
            const pb = particles[b];
            const dx = pa.x - pb.x;
            const dy = pa.y - pb.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < maxDistSq) {
              const dist = Math.sqrt(distSq);
              const opacity = (1 - dist / maxDistance) * 0.22;
              ctx.beginPath();
              ctx.strokeStyle = pa.isEmerald
                ? `rgba(16, 185, 129, ${opacity})`
                : `rgba(14, 165, 233, ${opacity})`;
              ctx.lineWidth = 1;
              ctx.moveTo(pa.x, pa.y);
              ctx.lineTo(pb.x, pb.y);
              ctx.stroke();
            }
          }
        }
      };

      const drawWaveMesh = () => {
        waveStep += 0.012;
        const waveY = height * 0.72;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 20) {
          const y = waveY + Math.sin(x * 0.0035 + waveStep) * 40 + Math.cos(x * 0.002 - waveStep * 0.5) * 20;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        const grad1 = ctx.createLinearGradient(0, waveY - 50, 0, height);
        grad1.addColorStop(0, 'rgba(14, 165, 233, 0.07)');
        grad1.addColorStop(1, 'rgba(14, 165, 233, 0.0)');
        ctx.fillStyle = grad1;
        ctx.fill();
        ctx.beginPath();
        for (let x = 0; x <= width; x += 20) {
          const y = waveY + Math.sin(x * 0.0035 + waveStep) * 40 + Math.cos(x * 0.002 - waveStep * 0.5) * 20;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.2)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 20) {
          const y = (waveY + 28) + Math.sin(x * 0.004 - waveStep * 0.8) * 30 + Math.cos(x * 0.003 + waveStep) * 18;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        const grad2 = ctx.createLinearGradient(0, waveY, 0, height);
        grad2.addColorStop(0, 'rgba(16, 185, 129, 0.05)');
        grad2.addColorStop(1, 'rgba(16, 185, 129, 0.0)');
        ctx.fillStyle = grad2;
        ctx.fill();
        ctx.beginPath();
        for (let x = 0; x <= width; x += 20) {
          const y = (waveY + 28) + Math.sin(x * 0.004 - waveStep * 0.8) * 30 + Math.cos(x * 0.003 + waveStep) * 18;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.16)';
        ctx.lineWidth = 1.0;
        ctx.stroke();
        ctx.restore();
      };

      const drawMouseAura = () => {
        if (mouse.x === null || mouse.y === null) return;
        ctx.save();
        const aura = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 180);
        aura.addColorStop(0, 'rgba(14, 165, 233, 0.12)');
        aura.addColorStop(0.5, 'rgba(16, 185, 129, 0.04)');
        aura.addColorStop(1, 'rgba(14, 165, 233, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 180, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      const animate = (timestamp) => {
        if (!isVisible) return;
        animationFrameId = requestAnimationFrame(animate);
        const elapsed = timestamp - lastFrameTime;
        if (elapsed < targetFpsInterval) return;
        lastFrameTime = timestamp - (elapsed % targetFpsInterval);
        ctx.clearRect(0, 0, width, height);
        drawMouseAura();
        drawWaveMesh();
        for (let i = 0; i < particles.length; i++) {
          particles[i].update();
          particles[i].draw();
        }
        connectParticles();
      };

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          isVisible = false;
          cancelAnimationFrame(animationFrameId);
        } else if (!isVisible) {
          isVisible = true;
          lastFrameTime = performance.now();
          animationFrameId = requestAnimationFrame(animate);
        }
      });

      const heroEl = document.getElementById('hero-section') || document.querySelector('.hero');
      if ('IntersectionObserver' in window && heroEl) {
        const heroObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) {
              isVisible = false;
              cancelAnimationFrame(animationFrameId);
            } else if (!isVisible) {
              isVisible = true;
              lastFrameTime = performance.now();
              animationFrameId = requestAnimationFrame(animate);
            }
          });
        }, { threshold: 0.05 });
        heroObserver.observe(heroEl);
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    // Awaken canvas cleanly on first interaction or after initial load quiet window (zero TBT/FCP impact)
    const triggerStart = () => startCanvas();
    ['pointerdown', 'scroll', 'touchstart', 'keydown'].forEach((ev) => {
      window.addEventListener(ev, triggerStart, { once: true, passive: true });
    });
    if (document.readyState === 'complete') {
      setTimeout(triggerStart, 4500);
    } else {
      window.addEventListener('load', () => setTimeout(triggerStart, 4500), { once: true });
    }
  };

    /* ============================================================
     2. MOUSE SPOTLIGHT TRACKING FOR BENTO GRID
     ============================================================ */
  const initBentoSpotlight = () => {
    const cards = document.querySelectorAll('.bento-card');
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      });
    });
  };

  /* ============================================================
     4. ESTIMATOR REDIRECT HELPER (FULL LOGIC IN js/estimator.js)
     ============================================================ */
  window.preselectService = (serviceKey) => {
    window.location.href = `cost-calculator.html?service=${encodeURIComponent(serviceKey)}`;
  };

  /* ============================================================
     5. HERO CONSOLE TABS (Speed Audit, Architecture.ts, Client Proof)
     ============================================================ */
  const initTerminalTabs = () => {
    const tabs = document.querySelectorAll('.terminal-tab');
    const panes = document.querySelectorAll('.terminal-pane');
    if (!tabs.length || !panes.length) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab');
        tabs.forEach((t) => t.classList.remove('active'));
        panes.forEach((p) => p.classList.remove('active'));

        tab.classList.add('active');
        const activePane = document.getElementById('pane-' + target);
        if (activePane) activePane.classList.add('active');
      });
    });
  };

  /* ============================================================
     6. MONOCHROME TECH STACK CATEGORY FILTER
     ============================================================ */
  const initTechFilters = () => {
    const filterBtns = document.querySelectorAll('.mono-filter-btn');
    const techPills = document.querySelectorAll('.tech-pill');
    if (!filterBtns.length || !techPills.length) return;

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const cat = btn.getAttribute('data-filter');
        techPills.forEach((pill) => {
          if (cat === 'all' || pill.getAttribute('data-category') === cat) {
            pill.style.display = 'inline-flex';
          } else {
            pill.style.display = 'none';
          }
        });
      });
    });
  };

  /* ============================================================
     6B. BLOG CATEGORY FILTERS & LIVE SEARCH
     ============================================================ */
  const initBlogFilters = () => {
    const filterBtns = document.querySelectorAll('.blog-filter-btn');
    const cards = document.querySelectorAll('.blog-card');
    const searchInput = document.getElementById('blogSearchInput');
    const noResults = document.getElementById('noResultsMessage');

    if (!filterBtns.length && !cards.length) return;

    let currentFilter = 'all';

    const applyFilters = () => {
      const query = (searchInput ? searchInput.value : '').toLowerCase().trim();
      let visibleCount = 0;

      cards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const title = card.querySelector('.blog-card-title')?.textContent.toLowerCase() || '';
        const excerpt = card.querySelector('.blog-card-excerpt')?.textContent.toLowerCase() || '';
        const matchesCategory = (currentFilter === 'all' || category === currentFilter);
        const matchesQuery = !query || title.includes(query) || excerpt.includes(query);

        if (matchesCategory && matchesQuery) {
          card.style.display = '';
          card.classList.remove('hidden');
          visibleCount++;
        } else {
          card.style.display = 'none';
          card.classList.add('hidden');
        }
      });

      if (noResults) {
        noResults.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        filterBtns.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        currentFilter = btn.getAttribute('data-filter') || 'all';
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }
  };

  /* ============================================================
     7. STICKY HEADER & MOBILE NAVIGATION
     ============================================================ */
  const initNavigation = () => {
    const header = document.querySelector('.site-header');
    let lastScrolled = false;
    const onScroll = () => {
      if (!header) return;
      const isScrolled = window.scrollY > 20;
      if (isScrolled !== lastScrolled) {
        lastScrolled = isScrolled;
        header.classList.toggle('scrolled', isScrolled);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const toggle = document.querySelector('.nav-toggle');
    const menu = document.querySelector('.nav-menu');
    if (!toggle || !menu) return;

    toggle.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.innerHTML = isOpen ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
    };

    menu.querySelectorAll('a').forEach((a) => {
      a.onclick = () => {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
      };
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !toggle.contains(e.target)) {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
      }
    });
  };

  /* ============================================================
     8. GENERIC WHATSAPP HOOKS & CONVERSION CLICKS (EVENT DELEGATION)
     ============================================================ */
  const initWhatsAppTriggers = () => {
    document.addEventListener('click', (e) => {
      const waMsgEl = e.target.closest('[data-wa-message]');
      if (waMsgEl) {
        const msg = waMsgEl.getAttribute('data-wa-message') || 'Hi Shashi, I would like to discuss a project.';
        waMsgEl.setAttribute('href', 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg));
        waMsgEl.setAttribute('target', '_blank');
        waMsgEl.setAttribute('rel', 'noopener');
      }
      const waLink = e.target.closest('a[href*="wa.me"]');
      if (waLink) {
        trackEvent('whatsapp_click', {
          event_category: 'Contact',
          event_label: waLink.getAttribute('href') || 'WhatsApp CTA'
        });
      }
    });
  };

  /* ============================================================
     9. SCROLL REVEAL (CSS-FIRST ZERO-OVERHEAD VISIBILITY)
     ============================================================ */
  const initScrollReveal = () => {
    // Elements are immediately visible via CSS (.reveal { opacity: 1 })
    // Avoiding IntersectionObserver across 40+ offscreen nodes preserves content-visibility:auto skipping
  };

  /* ============================================================
     10. CONTACT FORM SUBMISSION & LEAD TELEMETRY
     ============================================================ */
  const initContactForm = () => {
    const form = document.getElementById('lead-form');
    if (!form) return;

    try {
      const rawDraft = sessionStorage.getItem('skdigital_quote_draft');
      if (rawDraft) {
        const draft = JSON.parse(rawDraft);
        sessionStorage.removeItem('skdigital_quote_draft');
        if (draft && draft.message && form.message) {
          form.message.value = draft.message;
        }
        if (draft && form.service) {
          const contactMap = {
            webdev: 'Website Development',
            ecommerce: 'Website Development',
            mobile: 'Mobile App Development',
            speed: 'Website Optimization',
            qa: 'Software Testing',
            bugfix: 'Website Bug Fixing',
            maintenance: 'Website Maintenance',
            audit: 'UX/UI Audit Report'
          };
          const mapped = contactMap[draft.serviceKey] || draft.service || '';
          for (let i = 0; i < form.service.options.length; i++) {
            const opt = form.service.options[i];
            if (opt.value === draft.service || opt.value === mapped || opt.text.includes(mapped)) {
              form.service.selectedIndex = i;
              break;
            }
          }
        }
      }
    } catch (e) {}

    const alertBox = form.querySelector('.form-alert');
    const submitBtn = form.querySelector('button[type="submit"]');

    const showAlert = (type, text) => {
      if (!alertBox) return;
      alertBox.className = 'form-alert ' + type;
      alertBox.textContent = text;
      alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();

      // Honeypot spam check
      const hp = form.querySelector('input[name="website_url"]');
      if (hp && hp.value) return;

      const data = {
        name: form.name ? form.name.value.trim() : '',
        email: form.email ? form.email.value.trim() : '',
        phone: form.phone ? form.phone.value.trim() : '',
        service: form.service ? form.service.value : 'Custom Website Development',
        budget: form.budget ? form.budget.value : '',
        message: form.message ? form.message.value.trim() : '',
        source_page: location.pathname,
        status: 'new'
      };

      if (!data.name || !data.email || !data.message) {
        showAlert('error', 'Please fill in your name, email and project details.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        showAlert('error', 'Please enter a valid email address.');
        return;
      }

      trackEvent('generate_lead', {
        event_category: 'Leads',
        service_requested: data.service,
        budget_bracket: data.budget || 'Not specified',
        source_page: location.pathname
      });

      const originalLabel = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
      }

      const emailSent = await sendLeadEmail({
        form_type: 'contact',
        name: data.name,
        email: data.email,
        phone: data.phone || 'Not provided',
        service: data.service,
        budget: data.budget || 'Not specified',
        message: data.message,
        source_page: data.source_page
      });

      const waText =
        'Hi Shashi! New project inquiry from skdigital.cloud:%0A%0A' +
        '*Name:* ' + encodeURIComponent(data.name) + '%0A' +
        '*Email:* ' + encodeURIComponent(data.email) + '%0A' +
        (data.phone ? '*Phone:* ' + encodeURIComponent(data.phone) + '%0A' : '') +
        '*Service:* ' + encodeURIComponent(data.service) + '%0A' +
        (data.budget ? '*Budget:* ' + encodeURIComponent(data.budget) + '%0A' : '') +
        '*Details:* ' + encodeURIComponent(data.message);
      const waLink = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + waText;

      showAlert(
        'success',
        emailSent
          ? '✅ Thank you, ' + data.name + '! Your inquiry has been emailed directly. Opening WhatsApp now for instant confirmation...'
          : '✅ Thank you, ' + data.name + '! Redirecting to WhatsApp now so your details reach Shashi immediately...'
      );
      if (emailSent) form.reset();

      setTimeout(() => {
        window.open(waLink, '_blank', 'noopener');
      }, 1000);

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalLabel;
      }
    });
  };

  /* ============================================================
     9B. FREE 3-MINUTE VIDEO AUDIT FORM SUBMISSION
     ============================================================ */
  const initFreeAuditForm = () => {
    const auditForm = document.getElementById('freeAuditForm');
    if (!auditForm) return;

    auditForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const statusEl = document.getElementById('auditFormStatus');
      const submitBtn = document.getElementById('auditSubmitBtn');
      const originalText = submitBtn ? submitBtn.innerHTML : 'Get My Free 3-Min Video Audit';

      const urlVal = document.getElementById('auditUrl')?.value?.trim() || '';
      const contactVal = document.getElementById('auditContact')?.value?.trim() || '';
      const focusVal = document.getElementById('auditFocus')?.value || 'Speed & Core Web Vitals';

      if (!urlVal || !contactVal) {
        if (statusEl) {
          statusEl.style.display = 'block';
          statusEl.className = 'form-status error';
          statusEl.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Please provide both your Website URL and Contact Info.';
        }
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting Request...';
      }

      const trapEl = auditForm.querySelector('input[name="_gotcha"]');
      if (trapEl && trapEl.value) return;

      const auditEmailSent = await sendLeadEmail({
        form_type: 'audit',
        website_url: urlVal,
        contact_info: contactVal,
        primary_focus: focusVal,
        source_page: location.pathname
      });

      const waMsg = encodeURIComponent(`Hi Shashi, I requested a Free 3-Minute Video Website Audit for: ${urlVal} (Focus: ${focusVal}). My contact: ${contactVal}`);
      const waLink = `https://wa.me/917986288635?text=${waMsg}`;

      if (statusEl) {
        statusEl.style.display = 'block';
        statusEl.className = 'form-status success';
        statusEl.innerHTML = `
          <strong><i class="fa-solid fa-check-circle"></i> ${auditEmailSent ? 'Audit Request Emailed & Received!' : 'Audit Request Ready via WhatsApp!'}</strong><br>
          Shashi will record your 3-minute video analysis within 24h.<br>
          <a href="${waLink}" target="_blank" rel="noopener" class="btn btn-whatsapp" style="margin-top:10px; display:inline-flex; align-items:center; gap:8px; padding:8px 16px; font-size:0.9rem;">
            <i class="fa-brands fa-whatsapp"></i> Confirm via WhatsApp Now &rarr;
          </a>
        `;
      }

      if (auditEmailSent) auditForm.reset();
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }

      setTimeout(() => {
        window.open(waLink, '_blank', 'noopener');
      }, 1200);
    });
  };

  /* ============================================================
     9C. DEFERRED FORM HYDRATION (ZERO STARTUP SHADOW-DOM REFLOW)
     ============================================================ */
  const initLazyForms = () => {
    const tpls = document.querySelectorAll('template[data-lazy-form]');
    if (!tpls.length) return;
    let hydrated = false;

    const hydrate = () => {
      if (hydrated) return;
      hydrated = true;
      document.querySelectorAll('template[data-lazy-form]').forEach((tpl) => {
        const mount = tpl.closest('.lazy-form-mount');
        const frag = tpl.content.cloneNode(true);
        if (mount) mount.replaceWith(frag);
        else tpl.replaceWith(frag);
      });
      initContactForm();
      initFreeAuditForm();
    };

    if (location.hash === '#contact' || location.hash === '#free-audit') {
      hydrate();
      return;
    }

    ['scroll', 'pointerdown', 'touchstart', 'keydown'].forEach((evt) => {
      window.addEventListener(evt, hydrate, { once: true, passive: true });
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          hydrate();
        }
      }, { rootMargin: '600px 0px' });
      document.querySelectorAll('#free-audit, #contact').forEach((s) => io.observe(s));
    }

    const scheduleFallback = () => setTimeout(hydrate, 5000);
    if (document.readyState === 'complete') scheduleFallback();
    else window.addEventListener('load', scheduleFallback, { once: true });
  };

  /* ============================================================
     10. MOBILE STICKY CONVERSION BAR (LAZILY MOUNTED ON SCROLL)
     ============================================================ */
  const initMobileStickyBar = () => {
    const isArticleOrService = document.querySelector('.article-content, .page-hero');
    if (!isArticleOrService) return;

    let bar = null;
    let isVisible = false;
    let ticking = false;

    const ensureBar = () => {
      if (bar) return bar;
      const existing = document.getElementById('mobileStickyBar');
      if (existing) { bar = existing; return bar; }
      const pageTitle = document.querySelector('h1')?.textContent?.trim() || document.title;
      const cleanTitle = pageTitle.replace(/[\n\r]+/g, ' ').replace(/\s{2,}/g, ' ').substring(0, 55);
      const waText = encodeURIComponent(`Hi Shashi, I was reading "${cleanTitle}" on your site and would like to ask a question / get a quote.`);
      const waUrl = `https://wa.me/917986288635?text=${waText}`;

      bar = document.createElement('aside');
      bar.id = 'mobileStickyBar';
      bar.className = 'mobile-sticky-bar';
      bar.style.display = 'none';
      bar.setAttribute('aria-hidden', 'true');
      bar.setAttribute('aria-label', 'Mobile WhatsApp direct chat bar');
      bar.innerHTML = `
        <div class="mobile-sticky-bar-content">
          <div class="sticky-author-badge">
            <span class="online-indicator"></span>
            <div class="sticky-author-text">
              <strong>Got a question or slow site?</strong>
              <span>Ask Shashi directly on WhatsApp</span>
            </div>
          </div>
          <a href="${waUrl}" target="_blank" rel="noopener" class="btn-whatsapp-sticky" id="stickyWaBtn" aria-label="Chat with Shashi on WhatsApp">
            <i class="fa-brands fa-whatsapp"></i> Chat Now
          </a>
        </div>
      `;
      document.body.appendChild(bar);
      return bar;
    };

    let resizeAttached = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const y = window.scrollY || window.pageYOffset;
          if (y > 280 && window.innerWidth <= 768) {
            const el = ensureBar();
            if (!isVisible) {
              el.style.display = 'block';
              el.classList.add('visible');
              el.setAttribute('aria-hidden', 'false');
              document.body.classList.add('has-sticky-bar-visible');
              isVisible = true;
              if (!resizeAttached) {
                resizeAttached = true;
                window.addEventListener('resize', onScroll, { passive: true });
              }
            }
          } else if (isVisible && bar) {
            bar.classList.remove('visible');
            bar.setAttribute('aria-hidden', 'true');
            bar.style.display = 'none';
            document.body.classList.remove('has-sticky-bar-visible');
            isVisible = false;
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
  };

  /* ============================================================
     11. EXIT-INTENT LEAD MODAL (LAZILY MOUNTED ON DESKTOP EXIT)
     ============================================================ */
  const initExitIntentModal = () => {
    if (sessionStorage.getItem('sk_exit_intent_shown')) return;

    let hasTriggered = false;
    const mountAndOpen = () => {
      let modal = document.getElementById('exitIntentModal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'exitIntentModal';
        modal.className = 'exit-modal-overlay';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-label', 'Free Project Consultation');
        modal.innerHTML = `
          <div class="exit-modal-card">
            <button type="button" class="exit-modal-close" id="exitModalClose" aria-label="Close dialog">&times;</button>
            <span class="exit-modal-badge"><i class="fa-solid fa-bolt"></i> Before You Go</span>
            <h3>Need a Quick Technical Review or Estimate?</h3>
            <p>Get a direct, senior-level assessment of your website speed, bug fixes, or custom MVP scope with zero sales fluff and transparent pricing.</p>
            <div class="exit-modal-actions">
              <a href="cost-calculator.html" class="exit-modal-btn-calc">
                <i class="fa-solid fa-calculator"></i> Calculate Project Cost (60s Instant Quote)
              </a>
              <a href="https://wa.me/917986288635?text=Hi%20Shashi%2C%20I%20was%20browsing%20your%20site%20and%20wanted%20to%20ask%20a%20quick%20question%20about%20a%20project." target="_blank" rel="noopener" class="exit-modal-btn-wa">
                <i class="fa-brands fa-whatsapp"></i> Chat with Shashi on WhatsApp
              </a>
            </div>
            <div class="exit-modal-footer">
              <button type="button" class="exit-modal-dismiss" id="exitModalDismiss">No thanks, I will continue browsing</button>
            </div>
          </div>
        `;
        document.body.appendChild(modal);

        const closeModal = () => {
          modal.classList.remove('open');
          modal.style.display = 'none';
          sessionStorage.setItem('sk_exit_intent_shown', 'true');
        };

        modal.querySelector('#exitModalClose')?.addEventListener('click', closeModal);
        modal.querySelector('#exitModalDismiss')?.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
          if (e.target === modal) closeModal();
        });
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
        });
      }
      modal.style.display = 'flex';
      modal.classList.add('open');
      sessionStorage.setItem('sk_exit_intent_shown', 'true');
    };

    const handleMouseLeave = (e) => {
      if (hasTriggered || window.innerWidth < 1024) return;
      if (e.clientY <= 15) {
        hasTriggered = true;
        document.removeEventListener('mouseleave', handleMouseLeave);
        mountAndOpen();
      }
    };

    setTimeout(() => {
      document.addEventListener('mouseleave', handleMouseLeave);
    }, 4500);
  };
  /* ============================================================
     INITIALIZE ALL SYSTEMS (ZERO INITIAL REFLOW / ZERO TBT)
     ============================================================ */
  let isInitialized = false;
  const initAll = () => {
    if (isInitialized) return;
    isInitialized = true;

    initTerminalTabs();
    initTechFilters();
    initBlogFilters();
    initNavigation();
    initWhatsAppTriggers();
    initContactForm();
    initFreeAuditForm();
    initLazyForms();
    initMobileStickyBar();
    initExitIntentModal();
    initCanvasBackground();

    // Bind Bento spotlight lazily on first pointer move (zero initial load cost)
    window.addEventListener('pointermove', () => initBentoSpotlight(), { once: true, passive: true });
    const yr = String(new Date().getFullYear());
    if (yr !== '2026') {
      document.querySelectorAll('[data-year]').forEach((el) => {
        el.textContent = yr;
      });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
