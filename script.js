'use strict';

(function () {
  /* 1. Accessible mobile navigation toggle */
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.getElementById('primary-nav');

  if (navToggle && siteNav) {
    const closeMenu = () => {
      siteNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      siteNav.classList.toggle('is-open', !expanded);
      navToggle.setAttribute('aria-expanded', String(!expanded));
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        closeMenu();
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        siteNav.classList.contains('is-open') &&
        !siteNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  /* 2. Subtle fade-up on scroll (respects prefers-reduced-motion) */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealNodes = document.querySelectorAll('.reveal');

  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealNodes.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal-pending');
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    revealNodes.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        node.classList.add('reveal-pending');
        observer.observe(node);
      }
    });
  }

  /* 3. Demo video slots: show placeholder until media files exist, click-to-play when present */
  const demoContainers = document.querySelectorAll('[data-demo-container]');

  demoContainers.forEach((container) => {
    const video = container.querySelector('.demo-video');
    const playBtn = container.querySelector('.demo-play-btn');
    const placeholder = container.querySelector('.demo-placeholder');
    const posterSrc = container.getAttribute('data-poster');
    const card = container.closest('.project-card');
    const watchBtn = card ? card.querySelector('[data-watch-demo]') : null;

    if (!video || !playBtn || !placeholder || !posterSrc) return;

    const showFallback = () => {
      video.hidden = true;
      playBtn.hidden = true;
      placeholder.hidden = false;
      if (watchBtn) watchBtn.hidden = true;
    };

    const startPlay = () => {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            playBtn.hidden = true;
            video.controls = true;
          })
          .catch(() => {
            showFallback();
          });
      }
    };

    const probe = new Image();
    probe.onload = () => {
      placeholder.hidden = true;
      video.hidden = false;
      playBtn.hidden = false;
      if (watchBtn) watchBtn.hidden = false;
    };
    probe.onerror = showFallback;
    probe.src = posterSrc;

    playBtn.addEventListener('click', startPlay);
    video.addEventListener('pause', () => {
      if (!video.ended) playBtn.hidden = false;
    });
    video.addEventListener('play', () => {
      playBtn.hidden = true;
      video.controls = true;
    });
    video.addEventListener('error', showFallback);

    if (watchBtn) {
      watchBtn.addEventListener('click', () => {
        container.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'center',
        });
        if (video.paused) {
          startPlay();
        }
      });
    }
  });

  /* 4. Optional About headshot: stay hidden if assets/photo.jpg does not exist */
  const photoWrap = document.querySelector('[data-optional-photo]');
  if (photoWrap) {
    const img = photoWrap.querySelector('img');
    if (img) {
      const probe = new Image();
      probe.onload = () => {
        photoWrap.hidden = false;
      };
      probe.onerror = () => {
        photoWrap.hidden = true;
      };
      probe.src = img.getAttribute('src');
    }
  }
})();
