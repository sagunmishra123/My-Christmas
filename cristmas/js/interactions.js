/* ==========================================================================
   Lumière de Noël — Interactive Gift Boxes, Garland Lights, 3D Cards & Modal
   ========================================================================== */

(function (global) {
  'use strict';

  const NoelApp = (global.NoelApp = global.NoelApp || {});

  const COLLECTION_PIECES = [
    {
      eyebrow: 'Edition 01 · Botanical Sculpture',
      title: 'The Celestial Fir',
      img: 'assets/col-tree.webp',
      alt: 'Artisanal snow-frosted miniature silver fir tree with crystal icicles and warm fairy lights',
      message:
        'Hand-flocked alpine silver spruce set within a matte basalt vessel, draped in hand-cut optical crystal icicles and twenty-four warm-spectrum micro-starlights.',
      quote: '“Even the smallest evergreen remembers the quiet radiance of a winter forest.”',
    },
    {
      eyebrow: 'Edition 02 · Mouth-Blown Glassware',
      title: 'Venetian Starlight Baubles',
      img: 'assets/col-ornaments.webp',
      alt: 'Trio of hand-blown glass ornaments in frosted sapphire, crimson gold-star lacquer, and crystal',
      message:
        'A collector trio of mouth-blown glass orbs finished in frosted arctic sapphire, deep crimson lacquer dotted with 24k gold-leaf stars, and crystalline moonlight glass.',
      quote: '“Each ornament traps a fleeting flicker of hearthlight inside frozen midnight.”',
    },
    {
      eyebrow: 'Edition 03 · Signature Atelier Gifting',
      title: 'Royal Velvet Coffrets',
      img: 'assets/col-gifts.webp',
      alt: 'Stacked crimson velvet and midnight silk Christmas gift boxes tied with champagne gold ribbons',
      message:
        'Curated keepsake trunks wrapped in plush burgundy velvet and midnight-navy mulberry silk, hand-knotted with wide champagne satin ribbons and frosted cedar sprigs.',
      quote: '“The finest gifts begin before a single ribbon is untied.”',
    },
    {
      eyebrow: 'Edition 04 · Architectural Luminary',
      title: 'Solstice Brass Lantern',
      img: 'assets/col-lantern.webp',
      alt: 'Sculpted brushed-brass Christmas lantern glowing warmly beside frost and cedar sprigs',
      message:
        'Cast from aged brushed brass with delicate filigree arches and bevelled storm glass, designed to cast honeyed shadows over snow-dusted sills.',
      quote: '“One gentle flame turns the longest winter evening into a sanctuary.”',
    },
    {
      eyebrow: 'Edition 05 · Heirloom Keepsake',
      title: 'Atelier Snowglobe',
      img: 'assets/col-snowglobe.webp',
      alt: 'Crystal glass snowglobe enclosing a glowing snow-covered alpine chalet on a fluted bronze base',
      message:
        'An heirloom dome of pure optical glass perched on a fluted dark bronze plinth, sheltering an amber-lit alpine chalet amidst cascading silver snowfall.',
      quote: '“Turn the glass once, and an entire snowy world slows down just for you.”',
    },
    {
      eyebrow: 'Edition 06 · Winter Garlandry',
      title: 'Noël Frosted Wreath',
      img: 'assets/col-wreath.webp',
      alt: 'Winter evergreen wreath with frosted eucalyptus, gilded pinecones, crimson velvet bow, and fairy lights',
      message:
        'Woven fresh from silver-blue noble fir, frost-dusted eucalyptus, gilded pinecones, and a flowing crimson velvet bow interlaced with warm firefly wires.',
      quote: '“A circle of evergreen—promising light, hospitality, and renewal.”',
    },
  ];

  const GIFT_WISHES = [
    {
      eyebrow: 'Parcel I · Crimson Velvet Blessing',
      title: 'The Gift of Warmth & Kinship',
      message:
        'May your home overflow with unhurried laughter, glowing hearths, and the quiet comfort of being surrounded by everyone you hold dear.',
      quote: '“Christmas is not a date on the calendar—it is the warmth we kindle for one another.”',
    },
    {
      eyebrow: 'Parcel II · Sapphire Frost Blessing',
      title: 'The Gift of Peaceful Wonder',
      message:
        'Like fresh snow blanketing a midnight pine forest, may the coming season bring stillness to your thoughts and clarity to every dream ahead.',
      quote: '“In the hush of falling snow, every small light feels extraordinary.”',
    },
    {
      eyebrow: 'Parcel III · Gilded Starlight Blessing',
      title: 'The Gift of Radiant Joy',
      message:
        'May golden surprises find you in unexpected moments, illuminating your winter nights with celebration, gratitude, and bright new beginnings.',
      quote: '“Follow the brightest star—it always leads back to joy.”',
    },
    {
      eyebrow: 'Parcel IV · Emerald Pine Blessing',
      title: 'The Gift of Timeless Hope',
      message:
        'Just as evergreens thrive beneath the deepest frost, may your spirit remain vibrant, resilient, and filled with quiet promise all year through.',
      quote: '“Hope is the evergreen heart of winter.”',
    },
  ];

  function initInteractions({ particleEngine, onScrollTo, onOverlayChange }) {
    const gsap = global.gsap;
    const { ChimeSynth, prefersReducedMotion, isFinePointer } = NoelApp.utils;
    const reducedMotion = prefersReducedMotion();

    // 1. Header Scroll State & Sound Toggle
    const header = document.getElementById('site-header');
    const soundBtn = document.getElementById('sound-toggle');

    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        const enabled = ChimeSynth.toggle();
        soundBtn.classList.toggle('is-on', enabled);
        soundBtn.setAttribute('aria-pressed', String(enabled));
      });
    }

    global.addEventListener(
      'scroll',
      () => {
        if (!header) return;
        header.classList.toggle('is-scrolled', global.scrollY > 36);
      },
      { passive: true }
    );

    // 2. Mobile Navigation Drawer
    const menuBtn = document.getElementById('menu-btn');
    const drawer = document.getElementById('mobile-drawer');
    const drawerClose = document.getElementById('drawer-close');

    function setDrawer(open) {
      if (!drawer) return;
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
      if (onOverlayChange) onOverlayChange(open);
    }

    if (menuBtn) menuBtn.addEventListener('click', () => setDrawer(true));
    if (drawerClose) drawerClose.addEventListener('click', () => setDrawer(false));

    // Smooth Anchor / ScrollTo Triggers
    document.querySelectorAll('[data-scroll-to]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        const target = trigger.getAttribute('data-scroll-to');
        if (!target) return;
        e.preventDefault();
        setDrawer(false);
        if (onScrollTo) onScrollTo(target);
      });
    });

    // 3. 3D Card Tilt & Glare (Desktop Fine Pointer)
    if (isFinePointer() && !reducedMotion && gsap) {
      document.querySelectorAll('[data-tilt-card]').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          const rotateY = (px - 0.5) * 14;
          const rotateX = (0.5 - py) * 12;

          card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);

          gsap.to(card, {
            rotateX,
            rotateY,
            transformPerspective: 1050,
            duration: 0.45,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        });

        card.addEventListener('pointerleave', () => {
          gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.65,
            ease: 'elastic.out(1, 0.55)',
            overwrite: 'auto',
          });
        });
      });
    }

    // 4. Interactive Hanging Ornaments
    document.querySelectorAll('.hanging-ornament').forEach((ornament) => {
      const triggerChime = (emitBurst) => {
        const freq = parseFloat(ornament.dataset.note || '659.25');
        ChimeSynth.playNote(freq, 0.6);
        ornament.classList.add('is-chiming');
        setTimeout(() => ornament.classList.remove('is-chiming'), 450);

        if (gsap && !reducedMotion) {
          gsap.fromTo(
            ornament,
            { rotation: -9 },
            { rotation: 0, duration: 1.5, ease: 'elastic.out(1.2, 0.3)', overwrite: 'auto' }
          );
        }

        if (emitBurst && particleEngine) {
          const rect = ornament.getBoundingClientRect();
          particleEngine.burst(rect.left + rect.width / 2, rect.bottom - 18, {
            count: 20,
            speed: 140,
          });
        }
      };

      ornament.addEventListener('mouseenter', () => triggerChime(false));
      ornament.addEventListener('click', () => triggerChime(true));
    });

    // 5. Interactive String Garland Bulbs
    const garlandNodes = Array.from(document.querySelectorAll('.garland-node'));
    const rippleBtn = document.getElementById('ripple-lights-btn');

    function pulseBulb(node, toggleLit = false) {
      if (toggleLit) {
        node.classList.toggle('is-lit');
      } else {
        node.classList.add('is-lit');
      }
      node.classList.add('is-pulsing');
      setTimeout(() => node.classList.remove('is-pulsing'), 340);

      const freq = parseFloat(node.dataset.note || '659.25');
      if (node.classList.contains('is-lit')) {
        ChimeSynth.playNote(freq, 0.42);
      }

      if (particleEngine) {
        const rect = node.getBoundingClientRect();
        particleEngine.burst(rect.left + rect.width / 2, rect.bottom - 12, {
          count: 10,
          speed: 95,
          colors: ['#fff0b8', '#9ed4ff'],
        });
      }
    }

    garlandNodes.forEach((node) => {
      node.addEventListener('click', () => pulseBulb(node, true));
      if (isFinePointer() && !reducedMotion) {
        node.addEventListener('mouseenter', () => {
          node.classList.add('is-pulsing');
          setTimeout(() => node.classList.remove('is-pulsing'), 280);
          ChimeSynth.playNote(parseFloat(node.dataset.note || '659.25'), 0.3);
        });
      }
    });

    if (rippleBtn) {
      rippleBtn.addEventListener('click', () => {
        if (!ChimeSynth.enabled && soundBtn) {
          ChimeSynth.toggle(true);
          soundBtn.classList.add('is-on');
          soundBtn.setAttribute('aria-pressed', 'true');
        }
        garlandNodes.forEach((node, idx) => {
          setTimeout(() => pulseBulb(node, false), idx * 95);
        });
      });
    }

    // 6. Modal Logic (Shared by Gift Boxes & Collection Cards)
    const modal = document.getElementById('surprise-modal');
    const modalCard = modal ? modal.querySelector('.surprise-modal__card') : null;
    const modalMediaWrap = document.getElementById('modal-media-wrap');
    const modalImg = document.getElementById('modal-img');
    const modalEyebrow = document.getElementById('modal-eyebrow');
    const modalTitle = document.getElementById('modal-title');
    const modalMessage = document.getElementById('modal-message');
    const modalQuote = document.getElementById('modal-quote');
    const modalSparkBtn = document.getElementById('modal-spark-btn');
    let lastFocusedEl = null;

    function openModal(data, hasMedia = false) {
      if (!modal || !modalCard) return;
      lastFocusedEl = document.activeElement;

      if (hasMedia && data.img) {
        modalImg.src = data.img;
        modalImg.alt = data.alt || data.title;
        modalMediaWrap.hidden = false;
        modalCard.classList.add('has-media');
      } else {
        modalMediaWrap.hidden = true;
        modalCard.classList.remove('has-media');
      }

      modalEyebrow.textContent = data.eyebrow;
      modalTitle.textContent = data.title;
      modalMessage.textContent = data.message;
      modalQuote.textContent = data.quote;

      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      if (onOverlayChange) onOverlayChange(true);

      if (gsap && !reducedMotion) {
        gsap.fromTo(
          modal,
          { opacity: 0 },
          { opacity: 1, duration: 0.28, ease: 'power2.out' }
        );
        gsap.fromTo(
          modalCard,
          { y: 26, scale: 0.94, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.42, ease: 'power3.out' }
        );
      }

      const closeBtn = modal.querySelector('.surprise-modal__close');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function closeModal() {
      if (!modal || !modal.classList.contains('is-open')) return;

      const finalize = () => {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        if (onOverlayChange) onOverlayChange(false);
        if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
          lastFocusedEl.focus({ preventScroll: true });
        }
      };

      if (gsap && !reducedMotion) {
        gsap.to(modalCard, {
          y: 16,
          scale: 0.96,
          opacity: 0,
          duration: 0.22,
          ease: 'power2.in',
        });
        gsap.to(modal, {
          opacity: 0,
          duration: 0.24,
          ease: 'power2.in',
          onComplete: finalize,
        });
      } else {
        finalize();
      }
    }

    if (modal) {
      modal.querySelectorAll('[data-close-modal]').forEach((el) => {
        el.addEventListener('click', closeModal);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (modal.classList.contains('is-open')) closeModal();
          if (drawer && drawer.classList.contains('is-open')) setDrawer(false);
        }
      });
    }

    if (modalSparkBtn && particleEngine) {
      modalSparkBtn.addEventListener('click', () => {
        const rect = modalSparkBtn.getBoundingClientRect();
        particleEngine.burst(rect.left + rect.width / 2, rect.top, {
          count: 46,
          speed: 240,
        });
        ChimeSynth.playCelebrationChord();
      });
    }

    // Collection Piece Discovery Triggers
    document.querySelectorAll('[data-open-piece]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = Number(btn.getAttribute('data-open-piece'));
        const piece = COLLECTION_PIECES[idx];
        if (piece) {
          ChimeSynth.playNote(783.99, 0.35);
          openModal(piece, true);
        }
      });
    });

    document.querySelectorAll('.collect-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const idx = Number(card.getAttribute('data-piece'));
        const piece = COLLECTION_PIECES[idx];
        if (piece) {
          ChimeSynth.playNote(783.99, 0.35);
          openModal(piece, true);
        }
      });
    });

    // 7. Interactive Gift Boxes
    const giftBoxes = Array.from(document.querySelectorAll('.gift-box'));
    const giftsCounter = document.getElementById('gifts-counter');
    const resetGiftsBtn = document.getElementById('reset-gifts-btn');
    const openedSet = new Set();

    function syncGiftCounter() {
      if (giftsCounter) {
        giftsCounter.textContent = `Unwrapped Wishes: ${openedSet.size} / ${giftBoxes.length}`;
      }
      if (resetGiftsBtn) {
        resetGiftsBtn.hidden = openedSet.size === 0;
      }
    }

    giftBoxes.forEach((box) => {
      box.addEventListener('click', () => {
        const idx = Number(box.getAttribute('data-gift-id'));
        const lid = box.querySelector('.gift-box__lid');
        const cta = box.querySelector('.gift-box__cta');

        openedSet.add(idx);
        box.classList.add('is-opened');
        if (cta) cta.textContent = 'Wish Revealed · Open Again';
        syncGiftCounter();

        if (gsap && lid && !reducedMotion) {
          gsap.timeline()
            .to(box, { scale: 0.96, duration: 0.1, ease: 'power2.out' })
            .to(box, { scale: 1, duration: 0.3, ease: 'back.out(2)' }, '>')
            .to(
              lid,
              { y: -28, rotation: -16, x: -6, duration: 0.5, ease: 'back.out(1.7)' },
              0.08
            );
        }

        if (particleEngine) {
          const rect = box.getBoundingClientRect();
          particleEngine.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.42, {
            count: 42,
            speed: 220,
          });
        }

        ChimeSynth.playCelebrationChord();

        const wish = GIFT_WISHES[idx];
        if (wish) {
          setTimeout(() => openModal(wish, false), reducedMotion ? 10 : 280);
        }
      });
    });

    if (resetGiftsBtn) {
      resetGiftsBtn.addEventListener('click', () => {
        openedSet.clear();
        giftBoxes.forEach((box) => {
          box.classList.remove('is-opened');
          const cta = box.querySelector('.gift-box__cta');
          if (cta) cta.textContent = 'Click to Unwrap';
          const lid = box.querySelector('.gift-box__lid');
          if (gsap && lid) {
            gsap.to(lid, { y: 0, x: 0, rotation: 0, duration: 0.45, ease: 'power3.out' });
          }
        });
        syncGiftCounter();
      });
    }

    // 8. Final Celebration Button
    const celebrateBtn = document.getElementById('celebrate-btn');
    const celebrateSection = document.getElementById('celebration');
    const celebrateToast = document.getElementById('celebrate-toast');
    const toastMessages = [
      'Golden starlight illuminates the winter sky — Merry Christmas!',
      'May warmth, peace, and midnight magic stay with you all season.',
      'A fresh flurry of golden stardust has been sent across the night!',
    ];
    let toastIndex = 0;

    if (celebrateBtn) {
      celebrateBtn.addEventListener('click', () => {
        if (celebrateSection) celebrateSection.classList.add('is-celebrating');
        if (particleEngine) particleEngine.launchFireworks();
        ChimeSynth.playCelebrationChord();

        if (celebrateToast) {
          celebrateToast.textContent = toastMessages[toastIndex % toastMessages.length];
          toastIndex += 1;
          if (gsap && !reducedMotion) {
            gsap.fromTo(
              celebrateToast,
              { y: 12, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }
            );
          }
        }
      });
    }
  }

  NoelApp.initInteractions = initInteractions;
})(window);
