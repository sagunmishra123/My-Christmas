/* ==========================================================================
   Lumière de Noël — Canvas Snowfall, Cursor Stardust & Celebration Bursts
   ========================================================================== */

(function (global) {
  'use strict';

  const NoelApp = (global.NoelApp = global.NoelApp || {});

  class SnowParticleEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.flakes = [];
      this.sparks = [];
      this.rafId = null;
      this.lastTime = 0;
      this.windPhase = 0;
      this.isPaused = false;
      this.reducedMotion = NoelApp.utils.prefersReducedMotion();
      this.maxSparks = 220;

      this._onResize = this._debounce(this.resize.bind(this), 160);
      this._onVisibility = this._handleVisibility.bind(this);
      this._loop = this._loop.bind(this);
    }

    init() {
      if (!this.ctx) return;
      this.resize();
      this._seedFlakes();

      global.addEventListener('resize', this._onResize, { passive: true });
      document.addEventListener('visibilitychange', this._onVisibility);

      if (this.reducedMotion) {
        this._drawStaticSnow();
        return;
      }

      this.lastTime = performance.now();
      this.rafId = global.requestAnimationFrame(this._loop);
    }

    resize() {
      if (!this.canvas) return;
      this.dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.width = global.innerWidth;
      this.height = global.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this._seedFlakes();
    }

    _seedFlakes() {
      const targetCount = this.width < 640 ? 44 : this.width < 1100 ? 70 : 96;
      const count = this.reducedMotion ? Math.floor(targetCount * 0.45) : targetCount;

      this.flakes = Array.from({ length: count }, () => this._createFlake(true));
    }

    _createFlake(randomY = false) {
      const depth = Math.random();
      const isGoldenDust = Math.random() < 0.12;
      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : -10 - Math.random() * 40,
        radius: 0.9 + depth * 2.4,
        speedY: 16 + depth * 40,
        driftAmp: 10 + depth * 22,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.5 + Math.random() * 0.9,
        alpha: 0.22 + depth * 0.52,
        isGold: isGoldenDust,
      };
    }

    /**
     * Spawns delicate snow/star particles trailing the desktop pointer.
     */
    spawnCursorTrail(x, y) {
      if (this.reducedMotion || this.sparks.length >= this.maxSparks) return;

      const palette = ['#fff0b8', '#dfeeff', '#9ed4ff'];
      const color = palette[Math.floor(Math.random() * palette.length)];
      this.sparks.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 28,
        vy: 14 + Math.random() * 24,
        gravity: 22,
        size: 1.4 + Math.random() * 2.1,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
        color,
        isStar: Math.random() < 0.45,
      });
    }

    /**
     * Emits celebratory starlight burst from screen coordinates (x, y).
     */
    burst(x, y, options = {}) {
      if (this.reducedMotion) return;

      const count = options.count || 38;
      const speed = options.speed || 220;
      const colors = options.colors || ['#fff0b8', '#f2cb6d', '#dfeeff', '#e02b45'];

      for (let i = 0; i < count; i++) {
        if (this.sparks.length >= this.maxSparks + 160) break;
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const velocity = speed * (0.35 + Math.random() * 0.75);
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity - 50,
          gravity: 190,
          size: 2 + Math.random() * 2.8,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.75,
          color: colors[i % colors.length],
          isStar: i % 2 === 0,
        });
      }
    }

    /**
     * Multi-wave golden fireworks finale across the viewport.
     */
    launchFireworks() {
      if (this.reducedMotion) return;
      const waves = [
        { x: 0.25, y: 0.36, delay: 0 },
        { x: 0.74, y: 0.34, delay: 180 },
        { x: 0.5, y: 0.26, delay: 360 },
        { x: 0.35, y: 0.48, delay: 560 },
        { x: 0.66, y: 0.46, delay: 740 },
      ];
      waves.forEach((w) => {
        setTimeout(() => {
          this.burst(this.width * w.x, this.height * w.y, {
            count: 42,
            speed: 250,
          });
        }, w.delay);
      });
    }

    _loop(now) {
      if (this.isPaused) return;
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;

      this._update(dt);
      this._render();

      this.rafId = global.requestAnimationFrame(this._loop);
    }

    _update(dt) {
      this.windPhase += dt * 0.35;
      const globalWind = Math.sin(this.windPhase) * 14;

      for (let i = 0; i < this.flakes.length; i++) {
        const f = this.flakes[i];
        f.phase += f.phaseSpeed * dt;
        f.y += f.speedY * dt;
        f.x += (Math.sin(f.phase) * f.driftAmp + globalWind) * dt;

        if (f.y > this.height + 12) {
          this.flakes[i] = this._createFlake(false);
        } else if (f.x > this.width + 12) {
          f.x = -10;
        } else if (f.x < -12) {
          f.x = this.width + 10;
        }
      }

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.vy += s.gravity * dt;
        s.vx *= 0.985;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
    }

    _render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      for (let i = 0; i < this.flakes.length; i++) {
        const f = this.flakes[i];
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = f.isGold
          ? `rgba(255, 240, 184, ${f.alpha})`
          : `rgba(232, 244, 255, ${f.alpha})`;
        ctx.fill();
      }

      for (let i = 0; i < this.sparks.length; i++) {
        const s = this.sparks[i];
        const progress = s.life / s.maxLife;
        const alpha = 1 - progress;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;

        if (s.isStar) {
          this._drawFourPointStar(ctx, s.x, s.y, s.size * 2.1);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _drawFourPointStar(ctx, x, y, r) {
      const inner = r * 0.32;
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + inner, y - inner);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x + inner, y + inner);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - inner, y + inner);
      ctx.lineTo(x - r, y);
      ctx.lineTo(x - inner, y - inner);
      ctx.closePath();
      ctx.fill();
    }

    _drawStaticSnow() {
      this._render();
    }

    _handleVisibility() {
      if (this.reducedMotion) return;
      if (document.hidden) {
        this.isPaused = true;
        if (this.rafId) global.cancelAnimationFrame(this.rafId);
      } else {
        this.isPaused = false;
        this.lastTime = performance.now();
        this.rafId = global.requestAnimationFrame(this._loop);
      }
    }

    _debounce(fn, delay) {
      let timer;
      return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
      };
    }

    destroy() {
      if (this.rafId) global.cancelAnimationFrame(this.rafId);
      global.removeEventListener('resize', this._onResize);
      document.removeEventListener('visibilitychange', this._onVisibility);
    }
  }

  NoelApp.SnowParticleEngine = SnowParticleEngine;
})(window);
