/* ==========================================================================
   Lumière de Noël — Automatic Christmas Countdown with GSAP Digit Transitions
   ========================================================================== */

(function (global) {
  'use strict';

  const NoelApp = (global.NoelApp = global.NoelApp || {});

  function getNextChristmasTarget(now) {
    const year = now.getFullYear();
    const isChristmasDay = now.getMonth() === 11 && now.getDate() === 25;

    if (isChristmasDay) {
      return {
        isChristmasDay: true,
        year,
        targetDate: new Date(year, 11, 25, 0, 0, 0, 0),
      };
    }

    const thisYearChristmas = new Date(year, 11, 25, 0, 0, 0, 0);
    if (now < thisYearChristmas) {
      return {
        isChristmasDay: false,
        year,
        targetDate: thisYearChristmas,
      };
    }

    return {
      isChristmasDay: false,
      year: year + 1,
      targetDate: new Date(year + 1, 11, 25, 0, 0, 0, 0),
    };
  }

  function padTwo(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function initCountdown() {
    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minutesEl = document.getElementById('cd-minutes');
    const secondsEl = document.getElementById('cd-seconds');
    const targetLabelEl = document.getElementById('countdown-target');
    const statusEl = document.getElementById('countdown-status');

    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return null;

    const prev = { days: null, hours: null, minutes: null, seconds: null };
    const reducedMotion = NoelApp.utils.prefersReducedMotion();

    function updateUnit(el, key, nextVal, animate) {
      if (prev[key] === nextVal) return;
      prev[key] = nextVal;

      if (!animate || reducedMotion || typeof global.gsap === 'undefined') {
        el.textContent = nextVal;
        return;
      }

      const gsap = global.gsap;
      gsap.to(el, {
        yPercent: -55,
        opacity: 0,
        duration: 0.16,
        ease: 'power2.in',
        overwrite: true,
        onComplete: () => {
          el.textContent = nextVal;
          gsap.fromTo(
            el,
            { yPercent: 55, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.28, ease: 'power3.out', overwrite: true }
          );
        },
      });
    }

    function tick(isInitial = false) {
      const now = new Date();
      const info = getNextChristmasTarget(now);

      if (targetLabelEl) {
        targetLabelEl.textContent = `Next Celebration · December 25, ${info.year}`;
      }

      if (info.isChristmasDay) {
        updateUnit(daysEl, 'days', '00', !isInitial);
        updateUnit(hoursEl, 'hours', '00', !isInitial);
        updateUnit(minutesEl, 'minutes', '00', !isInitial);
        updateUnit(secondsEl, 'seconds', '00', !isInitial);
        if (statusEl) {
          statusEl.textContent = 'Merry Christmas! May today shimmer with everlasting magic.';
        }
        return;
      }

      const diffMs = Math.max(0, info.targetDate.getTime() - now.getTime());
      const totalSeconds = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      updateUnit(daysEl, 'days', padTwo(days), !isInitial);
      updateUnit(hoursEl, 'hours', padTwo(hours), !isInitial);
      updateUnit(minutesEl, 'minutes', padTwo(minutes), !isInitial);
      updateUnit(secondsEl, 'seconds', padTwo(seconds), !isInitial);
    }

    tick(true);
    const intervalId = global.setInterval(() => tick(false), 1000);
    return () => global.clearInterval(intervalId);
  }

  NoelApp.initCountdown = initCountdown;
})(window);
