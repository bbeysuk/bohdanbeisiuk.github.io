(() => {
  'use strict';
  const form = document.getElementById('playbook-form');
  if (!form) return;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('playbook-status');
  const success = document.getElementById('playbook-success');
  const consentText = "Хочу отримувати електронною поштою практичні поради з B2B-аутрічу та інформацію про послуги Богдана Бейсюка. Можу відмовитися будь-коли.";
  let submitting = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitting || !form.reportValidity()) return;
    if (form.elements._gotcha.value) return;
    submitting = true;
    button.disabled = true;
    button.textContent = 'Відкриваємо посібник…';
    status.className = 'form-status';
    status.textContent = 'Надсилаємо запит. Зачекайте, будь ласка.';
    const data = new FormData(form);
    data.set('email', form.elements.email.value.trim());
    data.set('name', form.elements.name.value.trim());
    data.set('website', form.elements.website.value.trim());
    data.set('marketing_consent', form.elements.marketing_consent.checked ? 'yes' : 'no');
    data.set('consent_text', consentText);
    data.set('consent_version', 'outbound-readiness-2026-11-21-uk-v1');
    data.set('privacy_notice_version', '2026-10-19');
    data.set('language', 'uk');
    data.set('submitted_at', new Date().toISOString());
    // Keep visitor contact details out of URLs, analytics, and browser storage.
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(form.action, {
        method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: controller.signal
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result || result.ok !== true) {
        if (response.status === 429) throw new Error('Забагато запитів. Зачекайте кілька хвилин і спробуйте ще раз.');
        throw new Error('Не вдалося підтвердити запит. Спробуйте ще раз або напишіть Богдану за посиланням нижче.');
      }
      status.className = 'form-status success';
    window.bbTrack('playbook_request', {form_name:'playbook', lead_type:'resource'});
      status.textContent = 'Запит підтверджено. Відкриваємо сторінку завантаження…';
      success.hidden = false;
      button.hidden = true;
      form.reset();
      window.location.assign(form.dataset.successUrl);
    } catch (error) {
      status.className = 'form-status error';
      status.textContent = error.name === 'AbortError'
        ? 'Час очікування вичерпано. Спробуйте ще раз або напишіть Богдану.'
        : error instanceof TypeError
          ? 'Не вдалося встановити з’єднання. Перевірте інтернет і спробуйте ще раз або напишіть Богдану.'
          : error.message;
      status.focus();
    } finally {
      clearTimeout(timeout);
      submitting = false;
      button.disabled = false;
      button.textContent = 'Отримати безкоштовний посібник';
    }
  });
})();
