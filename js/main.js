(() => {
  'use strict';

  /* ---------------- Mobile nav drawer ---------------- */
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  if (menuToggle && mainNav) {
    const menuIcon = menuToggle.querySelector('use');

    const closeMenu = () => {
      mainNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuIcon.setAttribute('href', '#icon-menu');
    };

    const toggleMenu = () => {
      const isOpen = mainNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuIcon.setAttribute('href', isOpen ? '#icon-close' : '#icon-menu');
    };

    menuToggle.addEventListener('click', toggleMenu);

    mainNav.querySelectorAll('[data-nav]').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  /* ---------------- Cursor-tracking ambient glow on car cards ---------------- */
  document.querySelectorAll('.car-card').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  /* ---------------- Light/dark theme toggle ---------------- */
  const themeToggle = document.getElementById('themeToggle');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
      }

      try {
        localStorage.setItem('theme', isDark ? 'light' : 'dark');
      } catch (err) {
        /* localStorage unavailable (private browsing, disabled storage) — the
           toggle still works for the current page view, it just won't persist. */
      }
    });
  }

  /* ---------------- Hero: scroll-driven slide + fade exit ----------------
     --hero-progress goes from 0 (top of page) to 1 (hero fully scrolled
     past); every transform and opacity in the hero's CSS derives from
     this one value, so the image and copy recede together as the
     visitor scrolls into the rest of the page. */
  const hero = document.querySelector('.hero');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (hero && !reducedMotion) {
    let heroTicking = false;

    const updateHeroProgress = () => {
      const rect = hero.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / rect.height, 0), 1);
      hero.style.setProperty('--hero-progress', progress.toFixed(3));
      heroTicking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!heroTicking) {
          requestAnimationFrame(updateHeroProgress);
          heroTicking = true;
        }
      },
      { passive: true }
    );

    updateHeroProgress();
  }

  /* ---------------- Scroll reveal: fade + rise + soften, staggered per group ---------------- */
  const staggerGroups = document.querySelectorAll(
    '.trust-row, .car-list, .cars-grid, .feature-grid, .services-list, .contact-info, .parts-grid'
  );

  staggerGroups.forEach((group) => {
    Array.from(group.children).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${Math.min(i, 5) * 70}ms`;
    });
  });

  // Hero copy and page-hero copy reveal as their own top-to-bottom sequence.
  document.querySelectorAll('.hero-copy > *, .page-hero .container > *').forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${i * 90}ms`;
  });

  const singleReveals = document.querySelectorAll(
    '.section-head, .statement-inner, .about-content p, .brand-strip-label, .brand-track'
  );

  singleReveals.forEach((el) => el.classList.add('reveal'));

  document.querySelectorAll('.hero-media').forEach((el) => el.classList.add('reveal-scale'));

  // The featured vehicle and CTA banners are the one or two focal points per
  // page — they get the emphasis glow instead of the standard grid fade-in.
  document.querySelectorAll('.featured-car, .cta-banner-inner').forEach((el) => el.classList.add('reveal-emphasis'));

  const revealTargets = document.querySelectorAll('.reveal, .reveal-scale, .reveal-emphasis');

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );

    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  // Tuning content blocks reveal top-to-bottom within each row.
  document.querySelectorAll('.tuning-content').forEach((content) => {
    Array.from(content.children).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${i * 80}ms`;
      if ('IntersectionObserver' in window) {
        const rowObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                rowObserver.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
        );
        rowObserver.observe(el);
      } else {
        el.classList.add('is-visible');
      }
    });
  });
  document.querySelectorAll('.tuning-media').forEach((el) => el.classList.add('reveal-scale'));
  document.querySelectorAll('.tuning-media.reveal-scale').forEach((el) => {
    if ('IntersectionObserver' in window) {
      const mediaObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              mediaObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 }
      );
      mediaObserver.observe(el);
    } else {
      el.classList.add('is-visible');
    }
  });

  /* ---------------- Parts page: search + category filter ---------------- */
  const partsSearch = document.getElementById('partsSearch');
  const filterPills = document.querySelectorAll('.filter-pill');
  const partCards = document.querySelectorAll('.part-card');
  const partsEmpty = document.getElementById('partsEmpty');

  if (partCards.length) {
    // Restore filter/search state from the URL (?category=&q=) so filtered
    // views are shareable and bookmarkable.
    const initialParams = new URLSearchParams(window.location.search);
    const initialCategory = initialParams.get('category');
    const initialQuery = initialParams.get('q');

    if (initialCategory) {
      const matchingPill = Array.from(filterPills).find((p) => p.dataset.filter === initialCategory);
      if (matchingPill) {
        filterPills.forEach((p) => p.classList.remove('is-active'));
        matchingPill.classList.add('is-active');
      }
    }

    if (initialQuery && partsSearch) {
      partsSearch.value = initialQuery;
    }

    const updateUrl = () => {
      const activePill = document.querySelector('.filter-pill.is-active');
      const category = activePill ? activePill.dataset.filter : 'all';
      const query = (partsSearch?.value || '').trim();

      const newParams = new URLSearchParams();
      if (category && category !== 'all') newParams.set('category', category);
      if (query) newParams.set('q', query);

      const newSearch = newParams.toString();
      const newUrl = window.location.pathname + (newSearch ? `?${newSearch}` : '');
      window.history.replaceState(null, '', newUrl);
    };

    const applyPartsFilter = () => {
      const query = (partsSearch?.value || '').toLowerCase().trim();
      const activePill = document.querySelector('.filter-pill.is-active');
      const activeCategory = activePill ? activePill.dataset.filter : 'all';

      let visibleCount = 0;

      partCards.forEach((card) => {
        const matchesCategory = activeCategory === 'all' || card.dataset.category === activeCategory;
        const haystack = `${card.dataset.keywords || ''} ${card.querySelector('h3')?.textContent || ''}`.toLowerCase();
        const matchesQuery = !query || haystack.includes(query);
        const visible = matchesCategory && matchesQuery;
        card.hidden = !visible;
        if (visible) visibleCount += 1;
      });

      if (partsEmpty) {
        partsEmpty.hidden = visibleCount !== 0;
      }

      updateUrl();
    };

    filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        filterPills.forEach((p) => p.classList.remove('is-active'));
        pill.classList.add('is-active');
        applyPartsFilter();
      });
    });

    if (partsSearch) {
      partsSearch.addEventListener('input', applyPartsFilter);
    }

    if (initialCategory || initialQuery) {
      applyPartsFilter();
    }
  }

  /* ---------------- Parts page: expandable detail ---------------- */
  document.querySelectorAll('.part-detail-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.part-card');
      const expanded = card.classList.toggle('is-expanded');
      btn.setAttribute('aria-expanded', String(expanded));
    });
  });

  /* ---------------- Tuning page: before/after comparison slider ---------------- */
  document.querySelectorAll('.compare-slider').forEach((slider) => {
    const handle = slider.querySelector('.compare-handle');
    if (!handle) return;

    let dragging = false;

    const setPos = (clientX) => {
      const rect = slider.getBoundingClientRect();
      const pct = ((clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(Math.max(pct, 0), 100);
      slider.style.setProperty('--compare-pos', `${clamped}%`);
      handle.setAttribute('aria-valuenow', String(Math.round(clamped)));
    };

    const onPointerMove = (e) => {
      if (!dragging) return;
      setPos(e.clientX);
    };

    const onPointerUp = () => {
      dragging = false;
    };

    slider.addEventListener('pointerdown', (e) => {
      dragging = true;
      setPos(e.clientX);
    });
    slider.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    handle.setAttribute('tabindex', '0');
    handle.setAttribute('role', 'slider');
    handle.setAttribute('aria-valuemin', '0');
    handle.setAttribute('aria-valuemax', '100');
    handle.setAttribute('aria-valuenow', '50');

    handle.addEventListener('keydown', (e) => {
      const current = parseFloat(slider.style.getPropertyValue('--compare-pos')) || 50;
      if (e.key === 'ArrowLeft') {
        const next = Math.max(current - 5, 0);
        slider.style.setProperty('--compare-pos', `${next}%`);
        handle.setAttribute('aria-valuenow', String(Math.round(next)));
        e.preventDefault();
      }
      if (e.key === 'ArrowRight') {
        const next = Math.min(current + 5, 100);
        slider.style.setProperty('--compare-pos', `${next}%`);
        handle.setAttribute('aria-valuenow', String(Math.round(next)));
        e.preventDefault();
      }
    });
  });

  /* ---------------- Tuning page: animated performance stat bars ---------------- */
  const perfStats = document.querySelectorAll('.perf-stat');

  if (perfStats.length && 'IntersectionObserver' in window) {
    const statObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            statObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    perfStats.forEach((stat) => statObserver.observe(stat));
  } else {
    perfStats.forEach((stat) => stat.classList.add('is-visible'));
  }

  /* ---------------- Contact page: form submits as a pre-filled email ----------------
     No backend on this site, so the form never sends anything itself — it just
     builds a mailto: link and hands off to the visitor's own email app. */
  const contactForm = document.getElementById('contactForm');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const subject = contactForm.subject.value;
      const message = contactForm.message.value.trim();

      const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      const mailtoUrl = `mailto:info@arevmotors.am?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      window.location.href = mailtoUrl;
    });
  }
})();
