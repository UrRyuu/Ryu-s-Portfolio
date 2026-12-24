import { createFloatingLogo } from './js/core/floating-logo.js';
import { createMenuOverlay } from './js/core/menu-overlay.js';
import { initScrollToTop } from './js/core/scroll-to-top.js';
import { initAboutSection } from './js/sections/about.js';
import { initCertificatesStack } from './js/sections/certificates.js';
import { initContactForm } from './js/sections/contact-form.js';
import { createHeroEntrance } from './js/sections/hero-entrance.js';
import { initProjectLightbox, initProjectsShowcase } from './js/sections/projects.js';
import { initServicesConsole } from './js/sections/services-console.js';
import { initScrollFloat } from './js/effects/scroll-float.js';
import { initScrollReveal } from './js/effects/scroll-reveal.js';
import { initSplitText } from './js/effects/split-text.js';
import { initTextType } from './js/effects/text-type.js';

let floatingLogo = null;
let menuOverlay = null;

const heroEntrance = createHeroEntrance({
  onHandoff: () => {
    floatingLogo?.measureSlots();
    floatingLogo?.reveal();
    floatingLogo?.schedule(false);
  },
});

menuOverlay = createMenuOverlay({
  onBeforeOpen: () => {
    if (heroEntrance.isActive()) heroEntrance.finish(true);
  },
  onToggle: (open) => {
    floatingLogo?.measureNavSlot();
    floatingLogo?.setInverted(open);
    floatingLogo?.schedule(true);
  },
});

floatingLogo = createFloatingLogo({
  heroEntrance,
  isMenuOpen: () => menuOverlay?.isOpen() ?? false,
  onRequestCloseMenu: () => menuOverlay?.setOpen(false, false),
});

heroEntrance.start();
if (floatingLogo) {
  if (heroEntrance.isLogoEntering()) {
    floatingLogo.measureNavSlot();
  }
  floatingLogo.recalc();
}

initContactForm();
initScrollToTop();
initAboutSection();
initCertificatesStack();
initScrollFloat();
initTextType();
initProjectsShowcase();
initProjectLightbox();
initScrollReveal();
initServicesConsole();
initSplitText();
