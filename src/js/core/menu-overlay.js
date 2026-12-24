/**
 * Fullscreen Staggered Menu overlay & 3-line hamburger toggle controller.
 */
export function createMenuOverlay({ onBeforeOpen, onToggle } = {}) {
  const menuToggle = document.getElementById('menuToggle');
  const menuOverlay = document.getElementById('menuOverlay');
  const menuBackdrop = document.getElementById('menuBackdrop');

  if (!menuToggle || !menuOverlay) return null;

  const overlayLinks = Array.from(menuOverlay.querySelectorAll('a'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isMenuOpen = false;
  let focusTimer = 0;

  const setOpen = (open, restoreFocus = false) => {
    if (isMenuOpen === open) return;
    if (open) onBeforeOpen?.();
    isMenuOpen = open;
    clearTimeout(focusTimer);

    document.documentElement.classList.toggle('menu-open', open);
    document.body.classList.toggle('menu-open', open);
    menuOverlay.classList.toggle('menu-overlay--open', open);
    menuOverlay.setAttribute('aria-hidden', String(!open));
    menuToggle.classList.toggle('menu-toggle--open', open);
    menuToggle.setAttribute('aria-expanded', String(open));

    onToggle?.(open);

    if (open) {
      focusTimer = setTimeout(() => {
        overlayLinks[0]?.focus({ preventScroll: true });
      }, reducedMotion.matches ? 0 : 280);
    } else if (restoreFocus) {
      menuToggle.focus({ preventScroll: true });
    }
  };

  menuToggle.addEventListener('click', () => setOpen(!isMenuOpen, false));
  menuBackdrop?.addEventListener('click', () => setOpen(false, true));

  overlayLinks.forEach((link) => {
    link.addEventListener('click', () => setOpen(false, false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isMenuOpen) {
      setOpen(false, true);
    }
  });

  return {
    setOpen,
    isOpen: () => isMenuOpen,
  };
}
