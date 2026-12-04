/* ==========================================================================
   Lumière de Noël — Custom Desktop Cursor, Magnetic CTAs & Spotlight Glow
   ========================================================================== */

(function (global) {
  'use strict';

  const NoelApp = (global.NoelApp = global.NoelApp || {});

  function initCursorAndMagnetics(particleEngine) {
    const finePointer = NoelApp.utils.isFinePointer();
    const reducedMotion = NoelApp.utils.prefersReducedMotion();

    if (!finePointer || reducedMotion || typeof global.gsap === 'undefined') {
      return;
    }

    const gsap = global.gsap;
    const cursorRoot = document.getElementById('custom-cursor');
    const ring = document.getElementById('cursor-ring');
    const star = document.getElementById('cursor-star');
    const labelEl = document.getElementById('cursor-label');

    if (cursorRoot && ring && star) {
      document.body.classList.add('has-custom-cursor');

      const ringX = gsap.quickTo(ring, 'left', { duration: 0.28, ease: 'power3.out' });
      const ringY = gsap.quickTo(ring, 'top', { duration: 0.28, ease: 'power3.out' });
      const starX = gsap.quickTo(star, 'left', { duration: 0.08, ease: 'power2.out' });
      const starY = gsap.quickTo(star, 'top', { duration: 0.08, ease: 'power2.out' });

      let lastTrailTime = 0;

      global.addEventListener(
        'pointermove',
        (e) => {
          ringX(e.clientX);
          ringY(e.clientY);
          starX(e.clientX);
          starY(e.clientY);

          const now = performance.now();
          if (particleEngine && now - lastTrailTime > 48) {
            lastTrailTime = now;
            particleEngine.spawnCursorTrail(e.clientX, e.clientY);
          }
        },
        { passive: true }
      );

      document.addEventListener('pointerleave', () => {
        gsap.to([ring, star], { opacity: 0, duration: 0.25 });
      });

      document.addEventListener('pointerenter', () => {
        gsap.to([ring, star], { opacity: 1, duration: 0.25 });
      });

      document.addEventListener('mouseover', (e) => {
        const labeledTarget = e.target.closest('[data-cursor-label]');
        if (labeledTarget) {
          labelEl.textContent = labeledTarget.getAttribute('data-cursor-label');
          ring.classList.add('is-labeled');
          ring.classList.remove('is-hovering');
          return;
        }

        const interactive = e.target.closest('a, button, [role="button"]');
        if (interactive) {
          ring.classList.add('is-hovering');
          ring.classList.remove('is-labeled');
        }
      });

      document.addEventListener('mouseout', (e) => {
        const fromInteractive = e.target.closest('[data-cursor-label], a, button, [role="button"]');
        if (!fromInteractive) return;

        const nextTarget = e.relatedTarget
          ? e.relatedTarget.closest('[data-cursor-label], a, button, [role="button"]')
          : null;

        if (!nextTarget) {
          ring.classList.remove('is-hovering', 'is-labeled');
          labelEl.textContent = '';
        }
      });

      global.addEventListener('pointerdown', () => {
        gsap.to(ring, { scale: 0.84, duration: 0.14, ease: 'power2.out' });
      });

      global.addEventListener('pointerup', () => {
        gsap.to(ring, { scale: 1, duration: 0.28, ease: 'elastic.out(1, 0.5)' });
      });
    }

    // Magnetic CTA Buttons
    document.querySelectorAll('.btn-magnetic').forEach((btn) => {
      const inner = btn.querySelector('.btn-magnetic__inner');
      const moveBtnX = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
      const moveBtnY = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
      const moveInnerX = inner ? gsap.quickTo(inner, 'x', { duration: 0.35, ease: 'power3.out' }) : null;
      const moveInnerY = inner ? gsap.quickTo(inner, 'y', { duration: 0.35, ease: 'power3.out' }) : null;

      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        moveBtnX(relX * 0.28);
        moveBtnY(relY * 0.28);
        if (moveInnerX && moveInnerY) {
          moveInnerX(relX * 0.12);
          moveInnerY(relY * 0.12);
        }
      });

      btn.addEventListener('pointerleave', () => {
        moveBtnX(0);
        moveBtnY(0);
        if (moveInnerX && moveInnerY) {
          moveInnerX(0);
          moveInnerY(0);
        }
      });
    });

    // Interactive Experience Section Spotlight Glow
    const expSection = document.getElementById('experience');
    const expGlow = document.getElementById('experience-glow');
    if (expSection && expGlow) {
      const glowX = gsap.quickTo(expGlow, 'left', { duration: 0.45, ease: 'power3.out' });
      const glowY = gsap.quickTo(expGlow, 'top', { duration: 0.45, ease: 'power3.out' });

      expSection.addEventListener(
        'pointermove',
        (e) => {
          const rect = expSection.getBoundingClientRect();
          glowX(e.clientX - rect.left);
          glowY(e.clientY - rect.top);
          gsap.to(expGlow, { opacity: 1, duration: 0.4, overwrite: 'auto' });
        },
        { passive: true }
      );

      expSection.addEventListener('pointerleave', () => {
        gsap.to(expGlow, { opacity: 0, duration: 0.5, overwrite: 'auto' });
      });
    }
  }

  NoelApp.initCursorAndMagnetics = initCursorAndMagnetics;
})(window);
