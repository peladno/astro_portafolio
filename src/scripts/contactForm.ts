import { siteConfig } from '../config/site';
import { translations } from '../i18n/translations';
import { getCurrentLocale } from './language';

type FormFieldEl = HTMLInputElement | HTMLTextAreaElement;

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const { rateLimitMs, maxMessageLength, minNameLength, minMessageLength } =
  siteConfig.contactForm;
const LAST_SENT_KEY = siteConfig.storageKeys.lastContactSent;

const SUCCESS_CLASSES = [
  'bg-green-500/10',
  'text-green-700',
  'dark:text-green-400',
  'border',
  'border-green-500/30',
];

const ERROR_CLASSES = [
  'bg-red-500/10',
  'text-[#bf3a2b]',
  'dark:text-[#e05343]',
  'border',
  'border-[#bf3a2b]/30',
  'dark:border-[#e05343]/30',
];

function setFieldError(
  field: FormFieldEl | null,
  errorEl: HTMLElement | null,
  message: string,
): void {
  if (!field || !errorEl) return;
  const errorId = field.dataset.error;

  if (message) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
    field.setAttribute('aria-invalid', 'true');
    if (errorId) field.setAttribute('aria-describedby', errorId);
  } else {
    errorEl.textContent = '';
    errorEl.classList.add('hidden');
    field.setAttribute('aria-invalid', 'false');
    field.removeAttribute('aria-describedby');
  }
}

function isRateLimited(): boolean {
  try {
    const lastSent = localStorage.getItem(LAST_SENT_KEY);
    return Boolean(lastSent && Date.now() - parseInt(lastSent, 10) < rateLimitMs);
  } catch {
    return false;
  }
}

function markSubmissionTimestamp(): void {
  try {
    localStorage.setItem(LAST_SENT_KEY, String(Date.now()));
  } catch {
    // Storage may be unavailable
  }
}

export function initContactForm(): void {
  const form = document.getElementById(
    'contact-form',
  ) as HTMLFormElement | null;
  if (!form) return;

  const nameInput = document.getElementById(
    'contact-name',
  ) as HTMLInputElement | null;
  const emailInput = document.getElementById(
    'contact-email',
  ) as HTMLInputElement | null;
  const messageInput = document.getElementById(
    'contact-message',
  ) as HTMLTextAreaElement | null;
  const charCount = document.getElementById('char-count');
  const submitBtn = document.getElementById(
    'submit-btn',
  ) as HTMLButtonElement | null;
  const submitIdle = document.getElementById('submit-idle');
  const submitSending = document.getElementById('submit-sending');
  const formStatus = document.getElementById('form-status');

  const nameError = document.getElementById('contact-name-error');
  const emailError = document.getElementById('contact-email-error');
  const messageError = document.getElementById('contact-message-error');

  const fields: (FormFieldEl | null)[] = [nameInput, emailInput, messageInput];
  const { form: copy } = translations.contact;

  const updatePlaceholders = (): void => {
    const isJa = getCurrentLocale() === 'ja';
    for (const el of fields) {
      if (!el) continue;
      const ph = isJa ? el.dataset.placeholderJa : el.dataset.placeholderEn;
      if (ph) el.placeholder = ph;
    }
  };

  const langObserver = new MutationObserver(updatePlaceholders);
  langObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });
  updatePlaceholders();

  messageInput?.addEventListener('input', () => {
    if (charCount) {
      charCount.textContent = `${messageInput.value.length} / ${maxMessageLength}`;
    }
  });

  const showStatus = (message: string, isSuccess: boolean): void => {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.classList.remove('hidden', ...SUCCESS_CLASSES, ...ERROR_CLASSES);
    formStatus.classList.add(...(isSuccess ? SUCCESS_CLASSES : ERROR_CLASSES));
  };

  const validateField = (field: FormFieldEl | null): boolean => {
    if (!field) return true;
    const locale = getCurrentLocale();
    const value = field.value.trim();

    if (field === nameInput) {
      const valid = value.length >= minNameLength;
      setFieldError(
        nameInput,
        nameError,
        valid ? '' : copy.validation.name[locale],
      );
      return valid;
    }

    if (field === emailInput) {
      const valid = EMAIL_PATTERN.test(value);
      setFieldError(
        emailInput,
        emailError,
        valid ? '' : copy.validation.email[locale],
      );
      return valid;
    }

    if (field === messageInput) {
      const valid = value.length >= minMessageLength;
      setFieldError(
        messageInput,
        messageError,
        valid ? '' : copy.validation.message[locale],
      );
      return valid;
    }

    return true;
  };

  const setSubmitting = (submitting: boolean): void => {
    if (submitBtn) {
      submitBtn.disabled = submitting;
      submitBtn.classList.toggle('opacity-60', submitting);
      submitBtn.classList.toggle('cursor-not-allowed', submitting);
    }
    submitIdle?.classList.toggle('hidden', submitting);
    submitSending?.classList.toggle('hidden', !submitting);
  };

  for (const field of fields) {
    field?.addEventListener('blur', () => {
      if (
        field.value.length > 0 ||
        field.getAttribute('aria-invalid') === 'true'
      ) {
        validateField(field);
      }
    });
    field?.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') {
        validateField(field);
      }
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const locale = getCurrentLocale();

    // Clear previous field errors
    setFieldError(nameInput, nameError, '');
    setFieldError(emailInput, emailError, '');
    setFieldError(messageInput, messageError, '');

    // Silent honeypot discard for bots
    const gotcha = form.querySelector<HTMLInputElement>(
      'input[name="_gotcha"]',
    )?.value;
    if (gotcha) {
      showStatus(copy.success[locale], true);
      form.reset();
      return;
    }

    if (isRateLimited()) {
      showStatus(copy.rateLimit[locale], false);
      return;
    }

    const nameValid = validateField(nameInput);
    const emailValid = validateField(emailInput);
    const messageValid = validateField(messageInput);

    if (!nameValid || !emailValid || !messageValid) {
      const firstInvalid = !nameValid
        ? nameInput
        : !emailValid
          ? emailInput
          : messageInput;
      firstInvalid?.focus();
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: nameInput?.value.trim() ?? '',
          email: emailInput?.value.trim() ?? '',
          message: messageInput?.value.trim() ?? '',
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      markSubmissionTimestamp();
      showStatus(copy.success[locale], true);
      form.reset();
      if (charCount) charCount.textContent = `0 / ${maxMessageLength}`;
    } catch {
      showStatus(copy.error[locale], false);
    } finally {
      setSubmitting(false);
    }
  });
}
