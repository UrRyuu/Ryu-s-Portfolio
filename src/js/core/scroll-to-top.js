/**
 * Floating Scroll-to-Top button with rAF-throttled passive scroll listener.
 */
export function initScrollToTop() {
  const scrollToTopBtn = document.getElementById('scrollToTopBtn');
  if (!scrollToTopBtn) return;

  let rafId = 0;
  const update = () => {
    rafId = 0;
    scrollToTopBtn.classList.toggle('show', window.scrollY > 400);
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    },
    { passive: true },
  );

  scrollToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  update();
}
