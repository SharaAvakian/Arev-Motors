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

  /* ---------------- Hero parallax ---------------- */
  const heroPhoto = document.querySelector('.hero-photo');
  const heroMedia = document.querySelector('.hero-media');

  if (heroPhoto && heroMedia && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let ticking = false;

    const updateParallax = () => {
      const rect = heroMedia.getBoundingClientRect();
      const travel = window.innerHeight + rect.height;
      const progress = Math.min(Math.max((window.innerHeight - rect.top) / travel, 0), 1);
      heroPhoto.style.setProperty('--parallax-y', `${(progress - 0.5) * 40}px`);
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateParallax();
  }

  /* ---------------- Scroll reveal: fade + rise + soften, staggered per group ---------------- */
  const staggerGroups = document.querySelectorAll(
    '.trust-row, .car-list, .cars-grid, .feature-grid, .services-list, .contact-info'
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
    '.hero-float-card, .section-head, .statement-inner, .featured-car, .cta-banner-inner, .about-content p, .brand-strip-label, .brand-track'
  );

  singleReveals.forEach((el) => el.classList.add('reveal'));

  const heroFloatCard = document.querySelector('.hero-float-card');
  if (heroFloatCard) {
    heroFloatCard.style.transitionDelay = '260ms';
  }

  document.querySelectorAll('.hero-art').forEach((el) => el.classList.add('reveal-scale'));

  const revealTargets = document.querySelectorAll('.reveal, .reveal-scale');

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
})();
