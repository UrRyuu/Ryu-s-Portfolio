/**
 * React Bits SplitText vanilla port (used on Services heading).
 */
export function initSplitText() {
  const targets = Array.from(document.querySelectorAll('[data-split-text]'));
  if (!targets.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  const initTarget = (el) => {
    const rawText = el.textContent || '';
    const stepDelay = Number(el.dataset.splitDelay ?? 50);

    el.textContent = '';
    Array.from(rawText).forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = 'split-char';
      span.textContent = ch === ' ' ? '\u00a0' : ch;
      span.style.transitionDelay = `${idx * stepDelay}ms`;
      el.appendChild(span);
    });

    const play = () => {
      requestAnimationFrame(() => {
        el.classList.add('is-revealed');
      });
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            play();
            io.disconnect();
          }
        },
        { threshold: 0.25, rootMargin: '0px 0px -60px 0px' },
      );
      io.observe(el);
    } else {
      play();
    }
  };

  const start = () => targets.forEach(initTarget);
  if (document.fonts?.ready) {
    document.fonts.ready.then(start);
  } else {
    start();
  }
}
