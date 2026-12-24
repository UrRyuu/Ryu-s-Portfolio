/**
 * Single Floating Logo controller:
 * Glides one fixed logo element smoothly from #heroLogoSlot to #navLogoSlot
 * inside the True Notch navbar using scroll progress + rAF.
 */
export function createFloatingLogo({ heroEntrance, isMenuOpen, onRequestCloseMenu } = {}) {
  const floatingLogo = document.getElementById('floatingLogo');
  const navbar = document.getElementById('navbar');
  const heroSlot = document.getElementById('heroLogoSlot');
  const navSlot = document.getElementById('navLogoSlot');
  const heroScrollIndicator = document.getElementById('heroScrollIndicator');

  if (!floatingLogo || !navbar || !heroSlot || !navSlot) return null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SCROLL_RANGE = 260;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  let heroBox = { x: 0, y: 0, w: 180, h: 240 };
  let navBox = { x: 24, y: 18, w: 48, h: 64 };
  let logoProgress = clamp01(window.scrollY / SCROLL_RANGE);
  let targetProgress = 0;
  let rafId = 0;
  let lastTime = 0;
  let animOverride = false;
  let resizeRaf = 0;
  let lastInnerWidth = window.innerWidth;
  let orientationTimer = 0;

  const menuOpen = () => Boolean(isMenuOpen?.());

  const measureNavSlot = () => {
    const navRect = navSlot.getBoundingClientRect();
    navBox = {
      x: navRect.left,
      y: navRect.top,
      w: Math.max(1, navRect.width),
      h: Math.max(1, navRect.height),
    };
  };

  const applyTransform = (p) => {
    const eased = easeOutCubic(clamp01(p));
    const endScale = navBox.h / heroBox.h;
    const scale = 1 + (endScale - 1) * eased;
    const x = heroBox.x + (navBox.x - heroBox.x) * eased;
    const y = heroBox.y + (navBox.y - heroBox.y) * eased;
    floatingLogo.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

    if (menuOpen()) {
      navbar.classList.add('navbar--visible', 'navbar--menu-open');
      floatingLogo.classList.add('floating-logo--docked');
    } else {
      navbar.classList.remove('navbar--menu-open');
      const navVisible = p >= 0.55;
      navbar.classList.toggle('navbar--visible', navVisible);
      floatingLogo.classList.toggle('floating-logo--docked', p >= 0.85);
    }

    if (heroScrollIndicator) {
      const hideIndicator = menuOpen() || window.scrollY > 40;
      if (hideIndicator && heroEntrance?.isIndicatorEntering()) {
        heroEntrance.clearIndicatorEntrance();
      }
      heroScrollIndicator.classList.toggle('hero-scroll-indicator--hidden', hideIndicator);
    }
  };

  const measureSlots = () => {
    const heroRect = heroSlot.getBoundingClientRect();

    heroBox = {
      x: heroRect.left + window.scrollX,
      y: heroRect.top + window.scrollY,
      w: Math.max(1, heroRect.width),
      h: Math.max(1, heroRect.height),
    };

    measureNavSlot();

    floatingLogo.style.width = `${heroBox.w}px`;
    floatingLogo.style.height = `${heroBox.h}px`;

    applyTransform(logoProgress);
  };

  const step = (now) => {
    rafId = 0;
    const scrollTarget = clamp01(window.scrollY / SCROLL_RANGE);
    targetProgress = menuOpen() ? 1 : scrollTarget;

    if (animOverride && !reducedMotion.matches) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const diff = targetProgress - logoProgress;
      if (Math.abs(diff) > 0.002) {
        logoProgress += diff * (1 - Math.exp(-16 * dt));
        applyTransform(logoProgress);
        rafId = requestAnimationFrame(step);
        return;
      }
      animOverride = false;
    }

    logoProgress = targetProgress;
    applyTransform(logoProgress);
  };

  const schedule = (animate = false) => {
    if (animate) animOverride = true;
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(step);
    }
  };

  const recalc = () => {
    if (heroEntrance?.isLogoEntering()) {
      measureNavSlot();
      return;
    }
    measureSlots();
    schedule(false);
  };

  const onResize = () => {
    // Ignore height-only resizes (e.g. mobile address bar collapse/expand)
    if (window.innerWidth === lastInnerWidth) return;
    lastInnerWidth = window.innerWidth;
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      recalc();
    });
  };

  const onOrientationChange = () => {
    clearTimeout(orientationTimer);
    orientationTimer = setTimeout(() => {
      lastInnerWidth = window.innerWidth;
      recalc();
    }, 120);
  };

  floatingLogo.addEventListener('click', (e) => {
    e.preventDefault();
    if (menuOpen()) onRequestCloseMenu?.();
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });

  window.addEventListener(
    'scroll',
    () => {
      if (heroEntrance?.isActive()) {
        heroEntrance.finish(true);
      }
      if (!menuOpen()) {
        animOverride = false;
        schedule(false);
      }
    },
    { passive: true },
  );

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', onOrientationChange, { passive: true });
  window.addEventListener('load', recalc);
  document.fonts?.ready.then(recalc);

  return {
    measureSlots,
    measureNavSlot,
    schedule,
    recalc,
    reveal: () => floatingLogo.classList.remove('floating-logo--entrance-hidden'),
    setInverted: (inverted) => floatingLogo.classList.toggle('floating-logo--inverted', inverted),
  };
}
