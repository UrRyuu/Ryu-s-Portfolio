/**
 * React Bits ScrollFloat vanilla port (used on Featured Projects heading).
 */
export function initScrollFloat() {
  const headings = Array.from(document.querySelectorAll('[data-scroll-float]'));
  if (!headings.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  const backInOut = (t, s = 2) => {
    const c = s * 1.525;
    let p = t * 2;
    if (p < 1) return 0.5 * (p * p * ((c + 1) * p - c));
    p -= 2;
    return 0.5 * (p * p * ((c + 1) * p + c) + 2);
  };

  const stretch = 2.3;
  const squeeze = Math.pow(stretch, -0.43);
  const stagger = 0.032;
  const duration = 0.85;

  const applyProgress = (chars, timelinePos) => {
    chars.forEach((ch, idx) => {
      const local = clamp01((timelinePos - idx * stagger) / duration);
      if (local >= 0.999) {
        ch.style.opacity = '1';
        ch.style.transform = 'none';
        return;
      }
      const eased = backInOut(local, 2);
      const opacity = clamp01(eased);
      const yPercent = (1 - eased) * 120;
      const sy = stretch + (1 - stretch) * eased;
      const sx = squeeze + (1 - squeeze) * eased;
      ch.style.opacity = opacity.toFixed(3);
      ch.style.transform = `translate3d(0, ${yPercent.toFixed(2)}%, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    });
  };

  headings.forEach((el) => {
    const rawText = (el.textContent || '').trim();
    const sr = document.createElement('span');
    sr.className = 'scroll-float-sr';
    sr.textContent = rawText;

    const visual = document.createElement('span');
    visual.className = 'scroll-float-text';
    visual.setAttribute('aria-hidden', 'true');

    const chars = [];
    rawText.split(/(\s+)/).forEach((part) => {
      if (part.trim() === '') {
        visual.appendChild(document.createTextNode(part));
        return;
      }
      const word = document.createElement('span');
      word.className = 'scroll-float-word';
      Array.from(part).forEach((ch) => {
        const span = document.createElement('span');
        span.className = 'scroll-float-char';
        span.textContent = ch;
        word.appendChild(span);
        chars.push(span);
      });
      visual.appendChild(word);
    });

    el.textContent = '';
    el.appendChild(sr);
    el.appendChild(visual);

    if (reducedMotion.matches) {
      chars.forEach((ch) => {
        ch.style.opacity = '1';
        ch.style.transform = 'none';
      });
      return;
    }

    const totalTimeline = duration + Math.max(0, chars.length - 1) * stagger;
    applyProgress(chars, 0);

    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      const startTime = performance.now();
      const tick = (now) => {
        const elapsed = (now - startTime) / 1000;
        applyProgress(chars, elapsed);
        if (elapsed < totalTimeline) {
          requestAnimationFrame(tick);
        } else {
          chars.forEach((ch) => {
            ch.style.opacity = '1';
            ch.style.transform = 'none';
            ch.style.willChange = 'auto';
          });
        }
      };
      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          play();
          obs.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
  });
}
