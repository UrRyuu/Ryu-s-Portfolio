/**
 * Contact Form interactivity: auto-grow textarea, validation, and FormSubmit.co.
 */
export function initContactForm() {
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const messageField = document.getElementById('message');

  const autoGrowTextarea = (el) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  if (messageField) {
    messageField.addEventListener('input', () => autoGrowTextarea(messageField));
  }

  const showFormStatus = (text, kind) => {
    if (!formStatus) return;
    formStatus.textContent = text;
    formStatus.className = `form-status ${kind}`;
    formStatus.style.display = 'block';
  };

  if (!contactForm) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Honeypot check (bots typically fill hidden fields)
    const honey = contactForm.querySelector('input[name="_honey"]')?.value || '';
    if (honey.trim() !== '') return;

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const name = (nameInput?.value || '').trim();
    const email = (emailInput?.value || '').trim();
    const message = (messageField?.value || '').trim();
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
      showFormStatus('Please fill in your name, email, and message.', 'error');
      if (!name) nameInput?.focus();
      else if (!email) emailInput?.focus();
      else messageField?.focus();
      return;
    }

    if (!emailPattern.test(email)) {
      showFormStatus('Please enter a valid email address.', 'error');
      emailInput?.focus();
      return;
    }

    if (submitBtn) {
      submitBtn.textContent = 'Sending...';
      submitBtn.disabled = true;
    }

    const targetEmail = 'ryuta.muhamad@gmail.com';

    fetch(`https://formsubmit.co/ajax/${targetEmail}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name,
        email,
        message,
        _subject: `New Message from ${name} (Portfolio)`,
      }),
    })
      .then((response) => {
        if (!response.ok) throw new Error('Request failed');
        return response.json();
      })
      .then(() => {
        showFormStatus(`Thanks, ${name}! Your message has been sent.`, 'success');
        contactForm.reset();
        if (messageField) messageField.style.height = '';

        if (submitBtn) {
          submitBtn.textContent = 'Send Message \u2192';
          submitBtn.disabled = false;
        }

        setTimeout(() => {
          if (formStatus) formStatus.style.display = 'none';
        }, 4500);
      })
      .catch(() => {
        showFormStatus('Oops! Something went wrong. Please try again.', 'error');
        if (submitBtn) {
          submitBtn.textContent = 'Send Message \u2192';
          submitBtn.disabled = false;
        }
      });
  });
}
