/**
 * Hero Masked Line Rise entrance animation controller.
 * Coordinates logo handoff (#heroLogoEntranceCopy -> #floatingLogo) and
 * scroll-indicator entrance cleanup without leaving stuck hidden states.
 */
export function createHeroEntrance({ onHandoff } = {}) {
  const heroSection = document.getElementById('home');
  const heroLine1 = document.getElementById('heroLine1');
  const heroLine2 = document.getElementById('heroLine2');
  const heroLogoEntranceCopy = document.getElementById('heroLogoEntranceCopy');
  const heroScrollIndicator = document.getElementById('heroScrollIndicator');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let isLogoEntering = Boolean(heroSection?.classList.contains('hero--entering'));
  let isHeroEntering = isLogoEntering;
  let isIndicatorEntering = Boolean(heroScrollIndicator?.classList.contains('hero-scroll-indicator--entering'));
  let entranceFallbackTimer = 0;

  const clearIndicatorEntrance = () => {
    if (!isIndicatorEntering) return;
    isIndicatorEntering = false;
    heroScrollIndicator?.classList.remove('hero-scroll-indicator--entering');
  };

  const finishLogoHandoff = () => {
    if (!isLogoEntering) return;
    isLogoEntering = false;
    heroLine1?.classList.add('hero-line--settled');
    heroLogoEntranceCopy?.remove();
    onHandoff?.();
  };

  const finishHeroLines = () => {
    if (!isHeroEntering) return;
    isHeroEntering = false;
    heroSection?.classList.remove('hero--entering');
    heroLine1?.classList.remove('hero-line--settled');
  };

  const finish = (alsoClearIndicator = true) => {
    clearTimeout(entranceFallbackTimer);
    entranceFallbackTimer = 0;
    const wasLogoEntering = isLogoEntering;
    const wasHeroEntering = isHeroEntering;
    if (alsoClearIndicator) clearIndicatorEntrance();
    finishHeroLines();
    if (wasLogoEntering) {
      isLogoEntering = false;
      heroLogoEntranceCopy?.remove();
      onHandoff?.();
    } else if (wasHeroEntering) {
      onHandoff?.();
    }
  };

  const start = () => {
    if (!heroSection) {
      finish(true);
      return;
    }

    if (reducedMotion.matches || window.scrollY >= 40) {
      finish(true);
      return;
    }

    heroLine1?.addEventListener('animationend', (e) => {
      if (e.animationName === 'heroLineRise') finishLogoHandoff();
    });

    heroLine2?.addEventListener('animationend', (e) => {
      if (e.animationName === 'heroLineRise') {
        finishHeroLines();
        if (isLogoEntering) finishLogoHandoff();
      }
    });

    heroScrollIndicator?.addEventListener('animationend', (e) => {
      if (e.animationName === 'heroIndicatorFadeIn') clearIndicatorEntrance();
    });

    entranceFallbackTimer = setTimeout(() => finish(true), 1200);
  };

  return {
    start,
    finish,
    clearIndicatorEntrance,
    isActive: () => isLogoEntering || isHeroEntering || isIndicatorEntering,
    isLogoEntering: () => isLogoEntering,
    isIndicatorEntering: () => isIndicatorEntering,
  };
}
