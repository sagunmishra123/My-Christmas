/* ==========================================================================
   Lumière de Noël — GSAP Choreography, Lenis Smooth Scroll & ScrollTriggers
   ========================================================================== */

(function (global) {
  'use strict';

  const NoelApp = (global.NoelApp = global.NoelApp || {});

  function initAnimations(particleEngine) {
    const { prefersReducedMotion, splitWords } = NoelApp.utils;
    const reducedMotion = prefersReducedMotion();

    if (typeof global.gsap === 'undefined') {
      const preloader = document.getElementById('preloader');
      if (preloader) preloader.style.display = 'none';
      document.body.classList.remove('is-loading');
      return {
        scrollToTarget: (sel) => {
          const el = document.querySelector(sel);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        },
        setOverlayOpen: () => {},
      };
    }

    const gsap = global.gsap;
    const ScrollTrigger = global.ScrollTrigger;
    const ScrollToPlugin = global.ScrollToPlugin;

    if (ScrollTrigger && ScrollToPlugin) {
      gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
    } else if (ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    // 1. Initialize Lenis Smooth Scroll and bind to GSAP ScrollTrigger
    let lenis = null;
    let isProgrammaticScroll = false;

    if (!reducedMotion && typeof global.Lenis !== 'undefined') {
      lenis = new global.Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });

      if (ScrollTrigger) {
        lenis.on('scroll', ScrollTrigger.update);
      }

      gsap.ticker.add((time) => {
        if (!isProgrammaticScroll) {
          lenis.raf(time * 1000);
        }
      });
      gsap.ticker.lagSmoothing(0);
    }

    /**
     * Smoothly scrolls to a target section using GSAP ScrollToPlugin while keeping
     * Lenis synchronized cleanly without scroll-position snap-back or overflow locking.
     */
    function scrollToTarget(selector) {
      const target = document.querySelector(selector);
      if (!target) return;

      if (reducedMotion) {
        target.scrollIntoView({ behavior: 'auto' });
        return;
      }

      const resumeLenis = () => {
        if (lenis) {
          lenis.scrollTo(global.scrollY, { immediate: true });
        }
        isProgrammaticScroll = false;
      };

      if (ScrollToPlugin) {
        isProgrammaticScroll = true;
        gsap.to(global, {
          scrollTo: { y: target, offsetY: 0, autoKill: true },
          duration: 1.25,
          ease: 'power3.inOut',
          overwrite: 'auto',
          onUpdate: () => {
            if (ScrollTrigger) ScrollTrigger.update();
          },
          onComplete: resumeLenis,
          onInterrupt: resumeLenis,
        });
        return;
      }

      if (lenis) {
        lenis.scrollTo(target, { offset: 0, duration: 1.35 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }

    function setOverlayOpen(isOpen) {
      if (!lenis) return;
      if (isOpen) {
        lenis.stop();
      } else {
        lenis.start();
      }
    }

    // 2. Prepare SplitText words ahead of ScrollTrigger measurements
    const splitTargets = Array.from(document.querySelectorAll('[data-split="words"]'));
    splitTargets.forEach((el) => splitWords(el));

    // Prepare SVG path lengths for stroke-dashoffset draw animations
    function prepareSvgStroke(el) {
      if (!el || typeof el.getTotalLength !== 'function') return 0;
      const len = el.getTotalLength();
      el.style.strokeDasharray = `${len}`;
      el.style.strokeDashoffset = `${len}`;
      return len;
    }

    const preloaderStar = document.querySelector('.preloader__star-path');
    const heroTreeContour = document.querySelector('.tree-contour');
    const celebrationTreePath = document.querySelector('.celebration__tree-path');
    const dividerPaths = Array.from(document.querySelectorAll('.section-divider__path'));

    if (!reducedMotion) {
      prepareSvgStroke(preloaderStar);
      prepareSvgStroke(heroTreeContour);
      prepareSvgStroke(celebrationTreePath);
      dividerPaths.forEach((p) => prepareSvgStroke(p));
    }

    // 3. Hero Entrance Timeline (Paused until preloader dissolves)
    function playHeroEntrance() {
      if (reducedMotion) return;

      const heroTitleWords = document.querySelectorAll('#hero-title .split-word');
      const heroOrnaments = document.querySelectorAll('.hanging-ornament');
      const treeBulbs = document.querySelectorAll('.tree-bulb');
      const treeGarland = document.querySelector('.tree-garland');
      const treeTopper = document.querySelector('.tree-topper');

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        '.hero__bg-img',
        { scale: 1.15 },
        { scale: 1.04, duration: 1.8, ease: 'power2.out' },
        0
      )
        .from(
          '.hero__eyebrow',
          { y: 20, opacity: 0, duration: 0.7 },
          0.1
        )
        .from(
          heroTitleWords,
          {
            yPercent: 115,
            opacity: 0,
            duration: 0.9,
            stagger: 0.055,
            ease: 'power4.out',
          },
          0.18
        )
        .from(
          '.hero__subtitle',
          { y: 22, opacity: 0, duration: 0.75 },
          0.52
        )
        .from(
          '.hero__actions > *',
          { y: 20, opacity: 0, duration: 0.7, stagger: 0.12 },
          0.66
        )
        .from(
          heroOrnaments,
          {
            y: -120,
            opacity: 0,
            duration: 1.15,
            stagger: 0.14,
            ease: 'elastic.out(1, 0.72)',
          },
          0.25
        )
        .to(
          heroTreeContour,
          { strokeDashoffset: 0, duration: 1.65, ease: 'power2.inOut' },
          0.2
        )
        .from(
          treeGarland,
          { opacity: 0, duration: 0.8 },
          0.95
        )
        .from(
          treeTopper,
          { scale: 0, opacity: 0, transformOrigin: 'center center', duration: 0.75, ease: 'back.out(2)' },
          1.05
        )
        .from(
          treeBulbs,
          { scale: 0, opacity: 0, transformOrigin: 'center center', stagger: 0.04, duration: 0.5, ease: 'back.out(2.2)' },
          1.1
        )
        .from(
          '.scroll-cue',
          { y: 14, opacity: 0, duration: 0.7 },
          1.2
        );

      // Continuous tree light twinkle & scroll spark loop
      gsap.to('.tree-bulb', {
        opacity: 0.38,
        scale: 0.85,
        transformOrigin: 'center center',
        duration: 1.1,
        stagger: { each: 0.18, from: 'random', repeat: -1, yoyo: true },
        ease: 'sine.inOut',
        delay: 1.6,
      });

      gsap.fromTo(
        '.scroll-cue__spark',
        { y: -18 },
        { y: 46, duration: 1.8, repeat: -1, ease: 'power1.inOut' }
      );
    }

    // 4. Preloader Star Choreography -> Unveil Hero
    function runPreloader() {
      const preloader = document.getElementById('preloader');
      const bar = document.getElementById('preloader-bar');
      const percentEl = document.getElementById('preloader-percent');

      if (!preloader) {
        document.body.classList.remove('is-loading');
        playHeroEntrance();
        return;
      }

      if (reducedMotion) {
        preloader.style.display = 'none';
        document.body.classList.remove('is-loading');
        return;
      }

      const counter = { val: 0 };
      const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
      const maxWait = new Promise((resolve) => setTimeout(resolve, 900));

      const introTl = gsap.timeline();
      introTl
        .to(preloaderStar, {
          strokeDashoffset: 0,
          duration: 1.05,
          ease: 'power2.inOut',
        })
        .to(
          '.preloader__orbit',
          { rotation: 90, transformOrigin: 'center center', duration: 1.2, ease: 'power1.inOut' },
          0
        )
        .to(
          counter,
          {
            val: 100,
            duration: 1.05,
            ease: 'power2.out',
            onUpdate: () => {
              const pct = Math.round(counter.val);
              if (bar) bar.style.width = `${pct}%`;
              if (percentEl) percentEl.textContent = `${pct}%`;
            },
          },
          0
        );

      Promise.all([
        new Promise((resolve) => introTl.eventCallback('onComplete', resolve)),
        Promise.race([fontsReady, maxWait]),
      ]).then(() => {
        gsap.to(preloader, {
          autoAlpha: 0,
          scale: 1.03,
          duration: 0.65,
          ease: 'power3.inOut',
          onComplete: () => {
            preloader.style.display = 'none';
            document.body.classList.remove('is-loading');
            if (ScrollTrigger) ScrollTrigger.refresh();
          },
        });
        playHeroEntrance();
      });
    }

    runPreloader();

    if (reducedMotion || !ScrollTrigger) {
      return { scrollToTarget, setOverlayOpen };
    }

    // 5. Hero Scroll Parallax
    gsap.to('.hero__bg-img', {
      yPercent: 14,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    gsap.to('.hero__tree-stage', {
      y: -36,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    // 6. SVG Constellation Dividers Stroke Draw
    dividerPaths.forEach((pathEl) => {
      const divider = pathEl.closest('.section-divider');
      const star = divider ? divider.querySelector('.section-divider__star') : null;

      gsap.to(pathEl, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: divider,
          start: 'top 92%',
          end: 'bottom 55%',
          scrub: 0.6,
        },
      });

      if (star) {
        gsap.from(star, {
          scale: 0,
          rotation: -90,
          transformOrigin: 'center center',
          duration: 0.7,
          ease: 'back.out(2)',
          scrollTrigger: {
            trigger: divider,
            start: 'top 80%',
            once: true,
          },
        });
      }
    });

    // 7. Section 2: Story Split-Screen Reveal & Parallax
    const storyFrame = document.querySelector('[data-clip-reveal]');
    if (storyFrame) {
      gsap.fromTo(
        storyFrame,
        { clipPath: 'inset(14% 10% 14% 10% round 3rem)', opacity: 0.35 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 1.75rem)',
          opacity: 1,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#story',
            start: 'top 74%',
            once: true,
          },
        }
      );
    }

    gsap.fromTo(
      '.story__img',
      { yPercent: -8 },
      {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: '.story__visual',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );

    gsap.from('.story__caption-card', {
      y: 28,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.story__visual',
        start: 'top 62%',
        once: true,
      },
    });

    gsap.from('#story-title .split-word', {
      yPercent: 115,
      opacity: 0,
      duration: 0.85,
      stagger: 0.055,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: '#story-title',
        start: 'top 82%',
        once: true,
      },
    });

    gsap.from('.story__lead, .story__body', {
      y: 24,
      opacity: 0,
      duration: 0.8,
      stagger: 0.14,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.story__content',
        start: 'top 72%',
        once: true,
      },
    });

    gsap.from('.story__pillar', {
      y: 26,
      opacity: 0,
      duration: 0.75,
      stagger: 0.12,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.story__pillars',
        start: 'top 82%',
        once: true,
      },
    });

    // 8. Section 3: Magical Collection — Responsive Horizontal Pin + Staggered Reveals
    gsap.from('#collection-title .split-word', {
      yPercent: 115,
      opacity: 0,
      duration: 0.85,
      stagger: 0.055,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: '#collection-title',
        start: 'top 85%',
        once: true,
      },
    });

    const collectionCards = Array.from(document.querySelectorAll('.collect-card'));
    const track = document.getElementById('collection-track');
    const progressBar = document.getElementById('collection-progress-bar');
    const counterEl = document.getElementById('collection-counter');

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      if (!track || collectionCards.length === 0) return undefined;

      const getScrollAmount = () => Math.max(0, track.scrollWidth - global.innerWidth + 48);

      const horizTween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: '#collection',
          pin: true,
          scrub: 1,
          start: 'top top',
          end: () => `+=${getScrollAmount()}`,
          invalidateOnRefresh: true,
          onLeave: () => {
            gsap.set(collectionCards, { opacity: 1, y: 0, scale: 1 });
          },
          onUpdate: (self) => {
            const pct = Math.max(12, self.progress * 100);
            if (progressBar) progressBar.style.width = `${pct.toFixed(1)}%`;
            if (counterEl) {
              const activeIdx = Math.min(
                collectionCards.length,
                Math.max(1, Math.round(self.progress * (collectionCards.length - 1)) + 1)
              );
              counterEl.textContent = `0${activeIdx} / 0${collectionCards.length}`;
            }
          },
        },
      });

      // Split initial visible cards vs offscreen cards so ultrawide viewports never leave cards hidden
      const initialCards = [];
      const horizontalCards = [];
      collectionCards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        if (rect.left < global.innerWidth * 0.92) {
          initialCards.push(card);
        } else {
          horizontalCards.push(card);
        }
      });

      if (initialCards.length) {
        gsap.from(initialCards, {
          y: 44,
          opacity: 0,
          scale: 0.95,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#collection',
            start: 'top 76%',
            once: true,
          },
        });
      }

      horizontalCards.forEach((card) => {
        gsap.from(card, {
          y: 40,
          opacity: 0,
          scale: 0.94,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            containerAnimation: horizTween,
            start: 'left 95%',
            once: true,
          },
        });
      });

      return () => {
        gsap.set(track, { clearProps: 'transform' });
      };
    });

    mm.add('(max-width: 1023px)', () => {
      if (progressBar) progressBar.style.width = '100%';
      if (counterEl) counterEl.textContent = `06 Pieces`;

      gsap.from(collectionCards, {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#collection-track',
          start: 'top 82%',
          once: true,
        },
      });
    });

    // 9. Section 4: Interactive Experience
    gsap.from('#experience-title .split-word', {
      yPercent: 115,
      opacity: 0,
      duration: 0.85,
      stagger: 0.05,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: '#experience-title',
        start: 'top 84%',
        once: true,
      },
    });

    gsap.from('.garland-stage', {
      y: 30,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.garland-stage',
        start: 'top 84%',
        once: true,
      },
    });

    gsap.from('.gift-box', {
      y: 42,
      opacity: 0,
      scale: 0.94,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.gift-grid',
        start: 'top 82%',
        once: true,
      },
    });

    // 10. Section 5: Countdown Celestial Orbit & Cards
    gsap.to('.countdown__orbit-svg', {
      rotation: 360,
      duration: 90,
      repeat: -1,
      ease: 'none',
      transformOrigin: 'center center',
    });

    gsap.from('#countdown-title .split-word', {
      yPercent: 115,
      opacity: 0,
      duration: 0.85,
      stagger: 0.055,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: '#countdown-title',
        start: 'top 84%',
        once: true,
      },
    });

    gsap.from('.time-card', {
      y: 36,
      opacity: 0,
      scale: 0.94,
      duration: 0.75,
      stagger: 0.09,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.countdown__grid',
        start: 'top 84%',
        once: true,
      },
    });

    // 11. Section 6: Final Celebration Reveal
    gsap.fromTo(
      '.celebration__bg-img',
      { yPercent: -6, scale: 1.08 },
      {
        yPercent: 6,
        scale: 1.02,
        ease: 'none',
        scrollTrigger: {
          trigger: '#celebration',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );

    if (celebrationTreePath) {
      gsap.to(celebrationTreePath, {
        strokeDashoffset: 0,
        duration: 1.4,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: '#celebration',
          start: 'top 72%',
          once: true,
        },
      });
    }

    gsap.from('#celebration-title .split-word', {
      yPercent: 115,
      opacity: 0,
      duration: 0.9,
      stagger: 0.055,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: '#celebration-title',
        start: 'top 82%',
        once: true,
      },
    });

    gsap.from('.celebration__subtext, .celebration__actions', {
      y: 26,
      opacity: 0,
      duration: 0.8,
      stagger: 0.14,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.celebration__subtext',
        start: 'top 86%',
        once: true,
      },
    });

    // 12. Active Nav & Constellation Rail Sync
    const sectionIds = ['hero', 'story', 'collection', 'experience', 'countdown', 'celebration'];
    const navLinks = Array.from(document.querySelectorAll('.site-nav__link'));
    const railItems = Array.from(document.querySelectorAll('.constellation-rail__item'));

    function setActiveSection(id) {
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('data-scroll-to') === `#${id}`);
      });
      railItems.forEach((item) => {
        item.classList.toggle('is-active', item.getAttribute('data-section') === id);
      });
    }

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      ScrollTrigger.create({
        trigger: el,
        start: 'top 45%',
        end: 'bottom 45%',
        onEnter: () => setActiveSection(id),
        onEnterBack: () => setActiveSection(id),
      });
    });

    global.addEventListener('load', () => {
      ScrollTrigger.refresh();
    });

    return { scrollToTarget, setOverlayOpen };
  }

  NoelApp.initAnimations = initAnimations;
})(window);
