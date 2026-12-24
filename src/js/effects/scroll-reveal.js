/**
 * React Bits ScrollReveal vanilla port (scroll-linked, zero extra libs).
 */
export function initScrollReveal() {
  const targets = Array.from(document.querySelectorAll('[data-scroll-reveal]'));
  if (!targets.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  const SCRUB_SPAN = 0.5;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  const instances = targets.map((el) => {
    const rawText = (el.textContent || '').replace(/\s+/g, ' ').trim();
    const baseOpacity = Number(el.dataset.baseOpacity ?? 0.1);
    const baseRotation = Number(el.dataset.baseRotation ?? 3);
    const blurStrength = Number(el.dataset.blurStrength ?? 4);
    const stagger = Math.max(0, Number(el.dataset.stagger ?? 0.05));

    el.setAttribute('aria-label', rawText);
    const wrapper = document.createElement('span');
    wrapper.className = 'scroll-reveal-text';
    wrapper.setAttribute('aria-hidden', 'true');

    const pieces = [];
    const wrapTextInto = (container, text) => {
      text.replace(/\s+/g, ' ').split(/(\s+)/).forEach((token) => {
        if (!token) return;
        if (token.trim() === '') {
          container.appendChild(document.createTextNode(' '));
          return;
        }
        const wordSpan = document.createElement('span');
        wordSpan.className = 'scroll-reveal-word';
        const pieceSpan = document.createElement('span');
        pieceSpan.className = 'scroll-reveal-piece';
        pieceSpan.textContent = token;
        wordSpan.appendChild(pieceSpan);
        container.appendChild(wordSpan);
        pieces.push(pieceSpan);
      });
    };

    const childNodes = Array.from(el.childNodes);
    childNodes.forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.matches?.('.about-part')) {
          const partText = (node.textContent || '').trim();
          node.textContent = '';
          wrapTextInto(node, partText);
        }
        wrapper.appendChild(node);
        return;
      }
      if (node.nodeType !== Node.TEXT_NODE) return;
      wrapTextInto(wrapper, node.nodeValue || '');
    });

    el.textContent = '';
    el.appendChild(wrapper);
    el.classList.add('scroll-reveal--wrapped');
    el.style.transformOrigin = '0% 50%';

    return {
      el,
      pieces,
      last: pieces.map(() => -1),
      lastRot: NaN,
      baseOpacity,
      baseRotation,
      blurStrength,
      stagger,
      total: SCRUB_SPAN + Math.max(0, pieces.length - 1) * stagger,
    };
  });

  const updateInstance = (inst) => {
    const rect = inst.el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const elH = Math.max(1, inst.el.offsetHeight);

    const rotDenom = Math.max(1, elH);
    const rotP = clamp01((vh - rect.top) / rotDenom);
    const rot = inst.baseRotation * (1 - rotP);
    const roundedRot = Math.abs(rot) < 0.01 ? 0 : +rot.toFixed(2);
    if (roundedRot !== inst.lastRot) {
      inst.lastRot = roundedRot;
      inst.el.style.transform = roundedRot === 0 ? '' : `rotate(${roundedRot}deg)`;
    }

    const isMobile = window.innerWidth < 768;
    const startOffset = (isMobile ? 0.08 : 0.2) * Math.min(elH, vh);
    const wordStart = vh - startOffset;
    const wordDenom = Math.max(1, isMobile ? elH * 0.72 : elH - startOffset);
    const wordP = clamp01((wordStart - rect.top) / wordDenom);
    const at = wordP * inst.total;

    for (let i = 0; i < inst.pieces.length; i++) {
      const t = clamp01((at - i * inst.stagger) / SCRUB_SPAN);
      if (t === inst.last[i]) continue;
      inst.last[i] = t;
      const piece = inst.pieces[i];
      if (t >= 1) {
        piece.style.opacity = '';
        piece.style.filter = '';
      } else {
        piece.style.opacity = (inst.baseOpacity + (1 - inst.baseOpacity) * t).toFixed(3);
        piece.style.filter = inst.blurStrength > 0 ? `blur(${(inst.blurStrength * (1 - t)).toFixed(2)}px)` : '';
      }
    }
  };

  let rafId = 0;
  const render = () => {
    rafId = 0;
    instances.forEach(updateInstance);
  };
  const schedule = () => {
    if (!rafId) rafId = requestAnimationFrame(render);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('load', schedule);
  document.fonts?.ready.then(schedule);
  render();
}
