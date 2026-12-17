const form = document.querySelector('#contact-form');
const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbw76q5WQFf6MmYHLSA9Na7WKRTygQ7K9d5DStw9zbSjB_WX7a4GaLfeeYc3WZClvjQr/exec';

function makeRequestId() {
  return 'REQ-' + crypto.randomUUID().toUpperCase();
}

if (form) {
  const params = new URLSearchParams(window.location.search);
  const reqInput = document.querySelector('#request-id');
  if (reqInput) reqInput.value = makeRequestId();

  ['source', 'medium', 'campaign'].forEach((key) => {
    const el = document.querySelector('#utm-' + key);
    if (el) el.value = params.get('utm_' + key) || '';
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const statusEl = document.querySelector('#form-status');
    const formData = new FormData(form);

    try {
      const response = await fetch(WEB_APP_URL, {
        method: 'POST',
        body: new URLSearchParams(formData)
      });
      const result = await response.json();

      if (result.ok) {
        statusEl.textContent = 'Готово! Заявка записана: ' + result.request_id;
        gtag('event', 'generate_lead', {
          lead_source: 'contact_form',
          request_id: result.request_id
        });
        form.reset();
        if (reqInput) reqInput.value = makeRequestId();
      } else {
        statusEl.textContent = 'Ошибка: ' + result.error;
        gtag('event', 'form_error', { error: result.error });
      }
    } catch (err) {
      statusEl.textContent = 'Ошибка сети. Попробуйте ещё раз.';
      gtag('event', 'form_error', { error: 'network' });
    }
  });
}


const programCta = document.querySelector('#program-cta');
if (programCta) {
  programCta.addEventListener('click', () => {
    document.querySelector('#program-preview').hidden = false;
    if (typeof gtag === 'function') {
      gtag('event', 'cta_click', {
        button_name: 'program',
        page_section: 'hero'
      });
    }
  });
}