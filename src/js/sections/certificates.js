/**
 * Certificates Scroll Stack (native sticky scroll + cached layout, zero wheel hijacking).
 */
export function initCertificatesStack() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const initScrollStack = (root) => {
    const inner = root.querySelector('.scroll-stack__inner');
    const end = root.querySelector('.scroll-stack__end');
    if (!inner || !end) return;
    const slots = Array.from(inner.querySelectorAll('[data-stack-slot]'));
    const spacers = Array.from(inner.querySelectorAll('.scroll-stack__spacer'));
    if (!slots.length) return;

    const cards = slots.map((slot) => slot.firstElementChild);
    const shades = cards.map((card) => (card ? card.querySelector('.scroll-stack-card__shade') : null));
    const depths = slots.map(() => 0);
    const cache = new Map();
    let heights = [];
    let cfg = null;
    let frame = 0;

    const desktopStackDistance = parseFloat(root.dataset.stackDistanceDesktop) || 44;
    const mobileStackDistance = parseFloat(root.dataset.stackDistanceMobile) || 38;
    const itemScaleOverride = parseFloat(root.dataset.itemScale) || 0.045;

    const computeConfig = () => {
      const isMobile = window.innerWidth <= 768;
      const safeTop = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-area-top')) || 0;
      return {
        itemDistance: isMobile ? 64 : 120,
        itemStackDistance: isMobile ? mobileStackDistance : desktopStackDistance,
        stackPosition: isMobile ? Math.max(100, Math.round(safeTop + 84)) : 102,
        itemScale: itemScaleOverride,
        baseScale: 0.82,
        dimAmount: 0.17,
        tiltAmount: isMobile ? 2 : 3.4,
        rotationAmount: isMobile ? 0.3 : 0.6,
        holdDistance: isMobile ? 80 : 120,
      };
    };

    const write = (key, value, apply) => {
      if (cache.get(key) === value) return;
      cache.set(key, value);
      apply(value);
    };

    const renderFrame = () => {
      frame = 0;
      if (!cfg) return;
      const count = slots.length;
      const tops = slots.map((slot) => slot.getBoundingClientRect().top);
      depths.fill(0);

      for (let j = 1; j < count; j++) {
        const pinBefore = cfg.stackPosition + (j - 1) * cfg.itemStackDistance;
        const start = pinBefore + heights[j - 1];
        const span = Math.max(1, start - pinBefore - cfg.itemStackDistance);
        const cover = Math.min(1, Math.max(0, (start - tops[j]) / span));
        for (let i = 0; i < j; i++) depths[i] += cover;
      }

      for (let i = 0; i < count; i++) {
        const card = cards[i];
        if (!card) continue;

        const depth = depths[i];
        const dim = 1 - Math.pow(1 - cfg.dimAmount, depth);

        if (reducedMotion.matches || depth < 0.0005) {
          write(`transform${i}`, '', (v) => {
            card.style.transform = v;
          });
        } else {
          const scale = Math.max(cfg.baseScale, 1 - depth * cfg.itemScale);
          const transform = `scale(${scale.toFixed(4)})`;
          write(`transform${i}`, transform, (v) => {
            card.style.transform = v;
          });
        }
        const shade = shades[i];
        if (shade) {
          write(`dim${i}`, dim.toFixed(3), (v) => {
            shade.style.opacity = v;
          });
        }
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(renderFrame);
    };

    const measureLayout = () => {
      cfg = computeConfig();
      const count = slots.length;

      slots.forEach((slot, i) => {
        const topPx = cfg.stackPosition + i * cfg.itemStackDistance;
        const bottomPx = (count - 1 - i) * cfg.itemStackDistance;
        write(`slotTop${i}`, `${topPx}px`, (v) => {
          slot.style.top = v;
        });
        write(`slotMargin${i}`, `${bottomPx}px`, (v) => {
          slot.style.marginBottom = v;
        });
        write(`slotZ${i}`, `${i + 1}`, (v) => {
          slot.style.zIndex = v;
        });
      });

      spacers.forEach((spacer, idx) => {
        const index = idx + 1;
        const gap = cfg.itemDistance - (count - index) * cfg.itemStackDistance;
        write(`spacerH${idx}`, `${Math.max(0, gap)}px`, (v) => {
          spacer.style.height = v;
        });
        write(`spacerM${idx}`, `${Math.min(0, gap)}px`, (v) => {
          spacer.style.marginTop = v;
        });
      });

      write('endHeight', `${cfg.holdDistance}px`, (v) => {
        end.style.height = v;
      });
      heights = slots.map((slot) => slot.offsetHeight);
      schedule();
    };

    const observer = new ResizeObserver(measureLayout);
    observer.observe(inner);
    let lastInnerWidth = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === lastInnerWidth) return;
      lastInnerWidth = window.innerWidth;
      measureLayout();
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', () => {
      lastInnerWidth = window.innerWidth;
      measureLayout();
    }, { passive: true });
    measureLayout();
  };

  document.querySelectorAll('[data-scroll-stack]').forEach(initScrollStack);
}
