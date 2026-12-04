/* ==========================================================================
   Lumière de Noël — Shared Utilities, Custom SplitText & Bell Chime Synth
   ========================================================================== */

(function (global) {
  'use strict';

  const NoelApp = (global.NoelApp = global.NoelApp || {});

  /**
   * Checks user reduced-motion preference.
   * @returns {boolean}
   */
  function prefersReducedMotion() {
    return Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  /**
   * Checks whether device uses a fine pointer with hover capability.
   * @returns {boolean}
   */
  function isFinePointer() {
    return Boolean(
      global.matchMedia && global.matchMedia('(hover: hover) and (pointer: fine)').matches
    );
  }

  /**
   * Clamp numeric value within [min, max].
   */
  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  /**
   * Custom SplitText utility that splits text into animated word spans while
   * preserving inline semantic elements like <em> and keeping screen-reader accessibility.
   * @param {HTMLElement} element
   * @returns {HTMLElement[]} Array of .split-word spans
   */
  function splitWords(element) {
    if (!element || element.dataset.splitDone === 'true') {
      return element ? Array.from(element.querySelectorAll('.split-word')) : [];
    }

    const plainText = element.textContent.replace(/\s+/g, ' ').trim();
    element.setAttribute('aria-label', plainText);

    const wordElements = [];

    function processNode(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        const tokens = node.textContent.split(/(\s+)/);

        tokens.forEach((token) => {
          if (!token) return;
          if (/^\s+$/.test(token)) {
            frag.appendChild(document.createTextNode(' '));
            return;
          }
          const outer = document.createElement('span');
          outer.className = 'split-word-wrap';
          outer.setAttribute('aria-hidden', 'true');

          const inner = document.createElement('span');
          inner.className = 'split-word';
          inner.textContent = token;

          outer.appendChild(inner);
          frag.appendChild(outer);
          wordElements.push(inner);
        });

        return frag;
      }

      if (node.nodeType === Node.ELEMENT_NODE) {
        const clone = node.cloneNode(false);
        clone.setAttribute('aria-hidden', 'true');
        Array.from(node.childNodes).forEach((child) => {
          clone.appendChild(processNode(child));
        });
        return clone;
      }

      return node.cloneNode(true);
    }

    const fragment = document.createDocumentFragment();
    Array.from(element.childNodes).forEach((child) => {
      fragment.appendChild(processNode(child));
    });

    element.textContent = '';
    element.appendChild(fragment);
    element.dataset.splitDone = 'true';
    return wordElements;
  }

  /**
   * Gentle Web Audio API crystalline bell chime synthesizer (opt-in via header toggle).
   */
  const ChimeSynth = {
    ctx: null,
    enabled: false,

    toggle(forceState) {
      this.enabled = typeof forceState === 'boolean' ? forceState : !this.enabled;
      if (this.enabled) {
        this._ensureContext();
        this.playNote(783.99, 0.22);
        setTimeout(() => this.playNote(1046.5, 0.26), 110);
      }
      return this.enabled;
    },

    _ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    },

    playNote(freq = 659.25, duration = 0.45) {
      if (!this.enabled) return;
      this._ensureContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const oscMain = this.ctx.createOscillator();
      const oscHarmonic = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      oscMain.type = 'sine';
      oscMain.frequency.setValueAtTime(freq, now);

      oscHarmonic.type = 'triangle';
      oscHarmonic.frequency.setValueAtTime(freq * 2, now);

      const harmonicGain = this.ctx.createGain();
      harmonicGain.gain.setValueAtTime(0.18, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.085, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      oscMain.connect(gain);
      oscHarmonic.connect(harmonicGain);
      harmonicGain.connect(gain);
      gain.connect(this.ctx.destination);

      oscMain.start(now);
      oscHarmonic.start(now);
      oscMain.stop(now + duration + 0.04);
      oscHarmonic.stop(now + duration + 0.04);
    },

    playCelebrationChord() {
      if (!this.enabled) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        setTimeout(() => this.playNote(freq, 0.75), idx * 95);
      });
    },
  };

  NoelApp.utils = {
    prefersReducedMotion,
    isFinePointer,
    clamp,
    splitWords,
    ChimeSynth,
  };
})(window);
