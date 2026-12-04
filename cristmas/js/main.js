/* ==========================================================================
   Lumière de Noël — Application Bootstrap
   ========================================================================== */

(function (global) {
  'use strict';

  const NoelApp = (global.NoelApp = global.NoelApp || {});

  function bootstrap() {
    // 1. Dynamic Footer Year
    const footerYear = document.getElementById('footer-year');
    if (footerYear) {
      footerYear.textContent = String(new Date().getFullYear());
    }

    // 2. Initialize Global Snowfall & Stardust Canvas Engine
    const snowCanvas = document.getElementById('snow-canvas');
    const particleEngine = new NoelApp.SnowParticleEngine(snowCanvas);
    particleEngine.init();

    // 3. Initialize GSAP Choreography, Lenis & ScrollTrigger
    const animController = NoelApp.initAnimations(particleEngine);

    // 4. Initialize Desktop Custom Cursor, Magnetic Buttons & Glow Spotlight
    NoelApp.initCursorAndMagnetics(particleEngine);

    // 5. Initialize Automatic Christmas Countdown
    NoelApp.initCountdown();

    // 6. Initialize Interactive Garlands, Gift Boxes, 3D Cards & Modals
    NoelApp.initInteractions({
      particleEngine,
      onScrollTo: animController.scrollToTarget,
      onOverlayChange: animController.setOverlayOpen,
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);
