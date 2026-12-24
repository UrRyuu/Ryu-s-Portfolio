/**
 * Contact Form interactivity: auto-grow textarea, validation, and Web3Forms AJAX API.
 */
const ACCESS_KEY_PLACEHOLDER = 'GANTI_DENGAN_ACCESS_KEY_KAMU';
const FALLBACK_EMAIL = 'ryuu.boooy@gmail.com';
const DEFAULT_BTN_LABEL = 'Send Message \u2192';

export function initContactForm() {
  const contactForm = document.getElementById('contactForm');
  const statusEl = document.getElementById('contact-status');
  const messageField = document.getElementById('message');

  const autoGrowTextarea = (el) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  if (messageField) {
    messageField.addEventListener('input', () => autoGrowTextarea(messageField));
  }

  let hideTimer = 0;
  const showStatus = (text, kind, autoHide = false) => {
    if (!statusEl) return;
    clearTimeout(hideTimer);
    statusEl.textContent = text;
    statusEl.className = `contact-status is-${kind}`;
    statusEl.hidden = false;

    if (autoHide) {
      hideTimer = setTimeout(() => {
        statusEl.hidden = true;
        statusEl.textContent = '';
        statusEl.className = 'contact-status';
      }, 6000);
    }
  };

  if (!contactForm) return;

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Anti-spam honeypot: silently ignore if botcheck is checked
    const botcheck = contactForm.querySelector('input[name="botcheck"]');
    if (botcheck?.checked) return;

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const name = (nameInput?.value || '').trim();
    const email = (emailInput?.value || '').trim();
    const message = (messageField?.value || '').trim();
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
      showStatus('Mohon lengkapi nama, email, dan pesan Anda terlebih dahulu.', 'error');
      if (!name) nameInput?.focus();
      else if (!email) emailInput?.focus();
      else messageField?.focus();
      return;
    }

    if (!emailPattern.test(email)) {
      showStatus('Format email belum valid. Mohon periksa kembali alamat email Anda.', 'error');
      emailInput?.focus();
      return;
    }

    const accessKey = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '').trim() || ACCESS_KEY_PLACEHOLDER;
    if (accessKey === ACCESS_KEY_PLACEHOLDER) {
      showStatus(
        `Form belum aktif (Access Key belum diatur). Sementara hubungi langsung ${FALLBACK_EMAIL}.`,
        'error',
      );
      return;
    }

    if (submitBtn) {
      submitBtn.textContent = 'SENDING...';
      submitBtn.disabled = true;
    }

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `Pesan Baru dari Portofolio \u2014 ${name}`,
          from_name: 'Ryuta Portfolio',
          replyto: email,
          name,
          email,
          message,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Request failed');
      }

      showStatus(`Terima kasih, ${name}! Pesan Anda sudah terkirim.`, 'success', true);
      contactForm.reset();
      if (messageField) messageField.style.height = '';
    } catch {
      showStatus(
        `Gagal mengirim pesan. Coba lagi nanti atau kirim email ke ${FALLBACK_EMAIL}.`,
        'error',
      );
    } finally {
      if (submitBtn) {
        submitBtn.textContent = DEFAULT_BTN_LABEL;
        submitBtn.disabled = false;
      }
    }
  });
}
