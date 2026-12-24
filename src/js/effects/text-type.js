/**
 * React Bits TextType vanilla port (used on Certificates heading).
 */
export function initTextType() {
  const elements = Array.from(document.querySelectorAll('[data-text-type]'));
  if (!elements.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  elements.forEach((el) => {
    const fullText = (el.textContent || '').trim();
    const chars = Array.from(fullText);
    const typingSpeed = Math.max(20, parseInt(el.dataset.typingSpeed, 10) || 75);

    const sr = document.createElement('span');
    sr.className = 'text-type__sr';
    sr.textContent = fullText;

    const content = document.createElement('span');
    content.className = 'text-type__content';
    content.setAttribute('aria-hidden', 'true');

    const typedSpan = document.createElement('span');
    typedSpan.className = 'text-type__typed';
    content.appendChild(typedSpan);

    const cursor = document.createElement('span');
    cursor.className = 'text-type__cursor text-type__cursor--bar';
    cursor.setAttribute('aria-hidden', 'true');
    const shape = document.createElement('span');
    shape.className = 'text-type__shape';
    cursor.appendChild(shape);
    content.appendChild(cursor);

    el.textContent = '';
    el.appendChild(sr);
    el.appendChild(content);

    if (reducedMotion.matches) {
      typedSpan.textContent = fullText;
      cursor.classList.add('text-type__cursor--static');
      return;
    }

    let started = false;
    let idx = 0;

    const typeNext = () => {
      if (idx < chars.length) {
        typedSpan.textContent += chars[idx];
        idx += 1;
        const jitter = Math.round((Math.random() - 0.35) * 35);
        setTimeout(typeNext, Math.max(35, typingSpeed + jitter));
      } else {
        cursor.classList.add('text-type__cursor--blink');
      }
    };

    const startTyping = () => {
      if (started) return;
      started = true;
      setTimeout(typeNext, 140);
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startTyping();
          obs.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
  });
}
