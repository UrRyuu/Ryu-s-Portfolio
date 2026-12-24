/**
 * About section: lazy-load <my-lanyard> web component on scroll intersection,
 * plus legacy #aboutCard 3D hover guard (retained safely if markup returns).
 */
export function initAboutSection() {
  const aboutCard = document.getElementById('aboutCard');
  if (aboutCard) {
    const glow = aboutCard.querySelector('.card-glow');

    aboutCard.addEventListener('mousemove', (e) => {
      const rect = aboutCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -12;
      const rotateY = ((x - centerX) / centerX) * 12;

      aboutCard.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      if (glow) {
        glow.style.left = `${x}px`;
        glow.style.top = `${y}px`;
      }
    });

    aboutCard.addEventListener('mouseleave', () => {
      aboutCard.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
      if (glow) glow.style.opacity = '0';
    });

    aboutCard.addEventListener('mouseenter', () => {
      if (glow) glow.style.opacity = '1';
    });
  }

  const aboutSection = document.getElementById('about');
  const lanyardContainer = document.getElementById('lanyard-container');
  const lanyardTemplate = document.getElementById('lanyard-template');
  const textContent = aboutSection?.querySelector('.about-text-content');

  if (aboutSection && lanyardContainer) {
    const mobileQuery = window.matchMedia('(max-width: 767.98px)');
    const BLEED_X = 8;
    let lastInnerWidth = window.innerWidth;
    let syncRaf = 0;
    let orientationTimer = 0;

    const resetLanyardInline = () => {
      lanyardContainer.style.position = '';
      lanyardContainer.style.top = '';
      lanyardContainer.style.left = '';
      lanyardContainer.style.width = '';
      lanyardContainer.style.height = '';
      lanyardContainer.style.margin = '';
      lanyardContainer.style.transform = '';
      lanyardContainer.style.zIndex = '';
    };

    const getRelativeOffset = (el, ancestor) => {
      let top = 0;
      let left = 0;
      let node = el;
      while (node && node !== ancestor) {
        top += node.offsetTop;
        left += node.offsetLeft;
        node = node.offsetParent;
      }
      return { top, left };
    };

    const syncLanyardToSpacer = () => {
      if (!mobileQuery.matches) {
        resetLanyardInline();
        return;
      }
      const spacer = aboutSection.querySelector('.about-lanyard-spacer');
      if (!spacer) return;
      const spacerW = spacer.offsetWidth;
      const spacerH = spacer.offsetHeight;
      if (spacerW < 1 || spacerH < 1) return;

      // Use layout offsets instead of transformed rects so ScrollReveal rotate() never shifts placement
      const { top, left: rawLeft } = getRelativeOffset(spacer, aboutSection);
      const sectionW = aboutSection.clientWidth;
      const left = Math.max(0, rawLeft - BLEED_X);
      const rightEdge = Math.min(sectionW, rawLeft + spacerW + BLEED_X);

      lanyardContainer.style.position = 'absolute';
      lanyardContainer.style.top = `${top.toFixed(1)}px`;
      lanyardContainer.style.left = `${left.toFixed(1)}px`;
      lanyardContainer.style.width = `${(rightEdge - left).toFixed(1)}px`;
      lanyardContainer.style.height = `${spacerH.toFixed(1)}px`;
      lanyardContainer.style.margin = '0';
      lanyardContainer.style.transform = 'none';
      lanyardContainer.style.zIndex = '2';
    };

    const scheduleSync = () => {
      if (syncRaf) cancelAnimationFrame(syncRaf);
      syncRaf = requestAnimationFrame(() => {
        syncRaf = 0;
        syncLanyardToSpacer();
      });
    };

    window.addEventListener(
      'resize',
      () => {
        if (window.innerWidth === lastInnerWidth) return;
        lastInnerWidth = window.innerWidth;
        scheduleSync();
      },
      { passive: true },
    );

    window.addEventListener(
      'orientationchange',
      () => {
        clearTimeout(orientationTimer);
        orientationTimer = setTimeout(() => {
          lastInnerWidth = window.innerWidth;
          scheduleSync();
        }, 120);
      },
      { passive: true },
    );

    window.addEventListener('load', scheduleSync);
    document.fonts?.ready.then(scheduleSync);
    mobileQuery.addEventListener?.('change', scheduleSync);

    if (textContent && 'ResizeObserver' in window) {
      const textRO = new ResizeObserver(scheduleSync);
      textRO.observe(textContent);
    }

    // Run after ScrollReveal mutates paragraph children
    requestAnimationFrame(syncLanyardToSpacer);
    syncLanyardToSpacer();
  }

  if (lanyardContainer && lanyardTemplate) {
    const mobileQuery = window.matchMedia('(max-width: 1023.98px)');
    let mounted = false;

    const mountObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !mounted) {
            mounted = true;
            lanyardContainer.appendChild(lanyardTemplate.content.cloneNode(true));
            obs.disconnect();

            // On mobile, hide off-screen GPU compositing without destroying physics state
            if (mobileQuery.matches) {
              const visibilityObserver = new IntersectionObserver(
                (visEntries) => {
                  const visible = visEntries.some((e) => e.isIntersecting);
                  lanyardContainer.style.visibility = visible ? 'visible' : 'hidden';
                },
                { rootMargin: '250px 0px' },
              );
              visibilityObserver.observe(lanyardContainer);
            }
          }
        });
      },
      { threshold: 0.2 },
    );
    mountObserver.observe(lanyardContainer);
  }
}
