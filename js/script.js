'use strict';

const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbw76q5WQFf6MmYHLSA9Na7WKRTygQ7K9d5DStw9zbSjB_WX7a4GaLfeeYc3WZClvjQr/exec';

function makeRequestId() {
  if (window.crypto && crypto.randomUUID) {
    return 'REQ-' + crypto.randomUUID().toUpperCase();
  }
  // запасной вариант, если crypto.randomUUID недоступен
  const hex = () => Math.floor(Math.random() * 16).toString(16);
  let uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16).toUpperCase();
  });
  return 'REQ-' + uuid;
}

const form = document.querySelector('#contact-form');
const reqInput = document.querySelector('#request-id');
const utmSourceInput = document.querySelector('#utm-source');
const utmMediumInput = document.querySelector('#utm-medium');
const utmCampaignInput = document.querySelector('#utm-campaign');

function fillHiddenFields() {
  const params = new URLSearchParams(window.location.search);
  if (reqInput) reqInput.value = makeRequestId();
  if (utmSourceInput) utmSourceInput.value = params.get('utm_source') || '';
  if (utmMediumInput) utmMediumInput.value = params.get('utm_medium') || '';
  if (utmCampaignInput) utmCampaignInput.value = params.get('utm_campaign') || '';
}

fillHiddenFields();

if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const statusEl = document.querySelector('#form-status');
    const formData = new FormData(form);

    try {
      await fetch(WEB_APP_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
        },
        body: new URLSearchParams(formData).toString()
      });

      statusEl.textContent = 'Готово! Учебная форма проверена.';
      if (typeof gtag === 'function') {
        gtag('event', 'generate_lead', {
          lead_source: 'contact_form'
        });
      }

      form.reset();
      fillHiddenFields();
    } catch (err) {
      statusEl.textContent = 'Ошибка сети. Попробуйте ещё раз.';
      if (typeof gtag === 'function') {
        gtag('event', 'form_error', {
          error: 'network'
        });
      }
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