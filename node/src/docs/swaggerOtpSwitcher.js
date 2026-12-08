// Client-side script loaded by Swagger UI (/api/docs/) via Helmet-safe 'self' origin.
// Adds Phone (SMS OTP) / Email (SMTP OTP) toggle checkboxes inside Login, Register, Verify, and Deletion operations.
export const swaggerOtpSwitcherScript = `(() => {
  const TARGET_PATHS = new Set([
    '/api/v1/customer/auth/register',
    '/api/v1/customer/auth/otp/request',
    '/api/v1/customer/auth/otp/verify',
    '/api/v1/customer/me/deletion',
  ]);

  function setNativeValue(el, value) {
    const proto = el.tagName === 'TEXTAREA'
      ? window.HTMLTextAreaElement.prototype
      : el.tagName === 'SELECT'
        ? window.HTMLSelectElement.prototype
        : window.HTMLInputElement.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
    if (descriptor && descriptor.set) {
      descriptor.set.call(el, value);
    } else {
      el.value = value;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function readChannel(opblock, path) {
    const textarea = opblock.querySelector('textarea.body-param__text');
    if (textarea && textarea.value) {
      try {
        const obj = JSON.parse(textarea.value);
        if (obj && (obj.channel === 'email' || obj.channel === 'sms')) {
          return obj.channel;
        }
        if (obj && obj.email && !obj.mobile && path !== '/api/v1/customer/me/deletion') {
          return 'email';
        }
      } catch {}
    }
    const select = opblock.querySelector('.examples-select select');
    if (select && (select.value === 'email' || select.value === 'sms')) {
      return select.value;
    }
    return 'sms';
  }

  function applyChannel(opblock, path, channel) {
    const select = opblock.querySelector('.examples-select select');
    if (select && Array.from(select.options).some((o) => o.value === channel)) {
      if (select.value !== channel) {
        setNativeValue(select, channel);
      }
    }

    const textarea = opblock.querySelector('textarea.body-param__text');
    if (textarea && textarea.value) {
      try {
        const parsed = JSON.parse(textarea.value);
        const next = { ...parsed, channel };
        if (path === '/api/v1/customer/auth/otp/request' || path === '/api/v1/customer/auth/otp/verify') {
          if (channel === 'email') {
            if (!next.email) next.email = 'ravi@example.com';
            delete next.mobile;
          } else {
            if (!next.mobile) next.mobile = '+919800000001';
            delete next.email;
          }
        } else if (path === '/api/v1/customer/auth/register') {
          if (channel === 'email' && !next.email) {
            next.email = 'ravi@example.com';
          }
          if (channel === 'sms' && !next.mobile) {
            next.mobile = '+919800000001';
          }
        }
        setNativeValue(textarea, JSON.stringify(next, null, 2));
      } catch {}
    }
  }

  function syncWidgetUI(widget, channel) {
    const smsBox = widget.querySelector('input[data-otp-channel="sms"]');
    const emailBox = widget.querySelector('input[data-otp-channel="email"]');
    const smsPill = widget.querySelector('[data-otp-pill="sms"]');
    const emailPill = widget.querySelector('[data-otp-pill="email"]');
    if (smsBox) smsBox.checked = channel === 'sms';
    if (emailBox) emailBox.checked = channel === 'email';
    if (smsPill) smsPill.classList.toggle('is-active', channel === 'sms');
    if (emailPill) emailPill.classList.toggle('is-active', channel === 'email');
  }

  function enhanceOpblock(opblock) {
    const pathEl = opblock.querySelector('.opblock-summary-path[data-path], .opblock-summary-path');
    const path = (pathEl && (pathEl.getAttribute('data-path') || pathEl.textContent || '')).trim();
    if (!TARGET_PATHS.has(path)) return;

    const reqSection = opblock.querySelector('.opblock-section-request-body');
    if (!reqSection) return;

    let widget = reqSection.querySelector('.vels-otp-channel-bar');
    if (!widget) {
      widget = document.createElement('div');
      widget.className = 'vels-otp-channel-bar';
      widget.innerHTML =
        '<span class="vels-otp-channel-label">OTP Channel:</span>' +
        '<label class="vels-otp-pill" data-otp-pill="sms">' +
          '<input type="checkbox" data-otp-channel="sms" />' +
          '<span>Phone OTP (SMS)</span>' +
        '</label>' +
        '<label class="vels-otp-pill" data-otp-pill="email">' +
          '<input type="checkbox" data-otp-channel="email" />' +
          '<span>Email OTP (SMTP)</span>' +
        '</label>' +
        '<span class="vels-otp-hint"></span>';

      const desc = reqSection.querySelector('.opblock-description-wrapper');
      if (desc && desc.nextSibling) {
        reqSection.insertBefore(widget, desc.nextSibling);
      } else {
        reqSection.prepend(widget);
      }

      const handlePick = (picked) => {
        applyChannel(opblock, path, picked);
        syncWidgetUI(widget, picked);
        const hint = widget.querySelector('.vels-otp-hint');
        if (hint) {
          hint.textContent = picked === 'email'
            ? 'Sends 4-digit OTP to Email inbox via SMTP'
            : 'Uses SMS OTP (Dev: 1234)';
        }
      };

      widget.querySelector('input[data-otp-channel="sms"]').addEventListener('change', () => handlePick('sms'));
      widget.querySelector('input[data-otp-channel="email"]').addEventListener('change', () => handlePick('email'));
    }

    const current = readChannel(opblock, path);
    syncWidgetUI(widget, current);
    const hint = widget.querySelector('.vels-otp-hint');
    if (hint) {
      hint.textContent = current === 'email'
        ? 'Sends 4-digit OTP to Email inbox via SMTP'
        : 'Uses SMS OTP (Dev: 1234)';
    }
  }

  function scanAll() {
    document.querySelectorAll('.opblock.is-open').forEach(enhanceOpblock);
  }

  const observer = new MutationObserver(() => {
    window.requestAnimationFrame(scanAll);
  });

  function start() {
    scanAll();
    const root = document.getElementById('swagger-ui') || document.body;
    observer.observe(root, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();`;
