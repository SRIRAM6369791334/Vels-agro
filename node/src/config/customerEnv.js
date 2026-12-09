import { createHmac } from 'node:crypto';
import env from './env.js';

const MIN_SECRET_LENGTH = 32;

/**
 * Settings of the customer (Android app) APIs. Values are read when used, so a
 * missing customer secret never stops the admin and partner APIs from starting.
 */
function secret(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  if (value === env.JWT.SECRET) {
    throw new Error(`${name} must differ from JWT_SECRET`);
  }
  if (env.isProduction && value.length < MIN_SECRET_LENGTH) {
    throw new Error(`${name} is too short: use at least ${MIN_SECRET_LENGTH} characters in production`);
  }
  return value;
}

function positive(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

const customerEnv = {
  get tokenSecret() {
    return secret('CUSTOMER_JWT_SECRET');
  },
  get otpSecret() {
    return secret('OTP_HASH_SECRET');
  },
  get smsProvider() {
    return process.env.SMS_PROVIDER?.trim() || 'none';
  },
  get devDefaultOtp() {
    if (this.isProduction) {
      return null;
    }
    const raw = process.env.DEV_DEFAULT_OTP?.trim();
    if (raw) {
      if (/^(off|false|none)$/i.test(raw)) {
        return null;
      }
      if (/^\d{4}$/.test(raw)) {
        return raw;
      }
    }
    if (!this.isTest && this.smsProvider === 'console') {
      return '1234';
    }
    return null;
  },
  /** Path of the Firebase service account JSON file. Keep the file outside the repository. */
  get fcmServiceAccountFile() {
    return process.env.FCM_SERVICE_ACCOUNT_FILE?.trim() || null;
  },
  /** Inline Firebase service account JSON (raw or base64-encoded), ideal for PaaS env vars like Render. */
  get fcmServiceAccountJson() {
    return process.env.FCM_SERVICE_ACCOUNT_JSON?.trim() || null;
  },
  get hasFcmConfig() {
    return Boolean(this.fcmServiceAccountJson || this.fcmServiceAccountFile);
  },
  /** All OTP messages of the last 24 hours, to cap the cost of SMS flooding. */
  get otpDailyCeiling() {
    return positive('OTP_DAILY_CEILING', 2000);
  },
  get mail() {
    const clean = (v) => {
      const s = v?.trim();
      return !s || /^(null|none)$/i.test(s) ? '' : s;
    };
    const mailer = (clean(process.env.MAIL_MAILER) || 'none').toLowerCase();
    const host = clean(process.env.MAIL_HOST);
    const port = Number(process.env.MAIL_PORT) || 587;
    const username = clean(process.env.MAIL_USERNAME);
    const password = process.env.MAIL_PASSWORD?.trim() || '';
    const encryption = (clean(process.env.MAIL_ENCRYPTION) || 'tls').toLowerCase();
    const scheme = clean(process.env.MAIL_SCHEME).toLowerCase();
    const brevoApiKey = clean(process.env.BREVO_API_KEY);
    const resendApiKey = clean(process.env.RESEND_API_KEY);
    const webhookUrl = clean(process.env.MAIL_WEBHOOK_URL);
    const webhookSecret = clean(process.env.MAIL_WEBHOOK_SECRET);
    const gmailClientId = clean(process.env.GMAIL_CLIENT_ID);
    const gmailClientSecret = clean(process.env.GMAIL_CLIENT_SECRET);
    const gmailRefreshToken = clean(process.env.GMAIL_REFRESH_TOKEN);
    const emailjsServiceId = clean(process.env.EMAILJS_SERVICE_ID);
    const emailjsTemplateId = clean(process.env.EMAILJS_TEMPLATE_ID);
    const emailjsPublicKey = clean(process.env.EMAILJS_PUBLIC_KEY);
    const emailjsPrivateKey = clean(process.env.EMAILJS_PRIVATE_KEY);
    const fromAddress =
      clean(process.env.MAIL_FROM_ADDRESS) ||
      (mailer === 'resend' ? 'onboarding@resend.dev' : username);
    const fromName = clean(process.env.MAIL_FROM_NAME) || 'Vels Agro';
    return {
      mailer,
      host,
      port,
      username,
      password,
      encryption,
      scheme,
      brevoApiKey,
      resendApiKey,
      webhookUrl,
      webhookSecret,
      gmailClientId,
      gmailClientSecret,
      gmailRefreshToken,
      emailjsServiceId,
      emailjsTemplateId,
      emailjsPublicKey,
      emailjsPrivateKey,
      fromAddress,
      fromName,
      isConfigured:
        (mailer === 'emailjs' && Boolean(emailjsServiceId && emailjsTemplateId && emailjsPublicKey && emailjsPrivateKey)) ||
        (mailer === 'gmail_api' && Boolean(gmailClientId && gmailClientSecret && gmailRefreshToken)) ||
        ((mailer === 'gas' || mailer === 'webhook') &&
          Boolean(webhookUrl && webhookUrl.startsWith('https://') && webhookSecret)) ||
        (mailer === 'brevo' && Boolean(brevoApiKey && fromAddress)) ||
        (mailer === 'resend' && Boolean(resendApiKey)) ||
        (mailer === 'smtp' && Boolean(host && username && password)),
    };
  },
  tokenIssuer: 'vels-api',
  tokenAudience: 'vels-customer-app',
  requestsPerIpMinute: positive('CUSTOMER_RATE_LIMIT_PER_MINUTE', 600),
  readsPerCustomerMinute: 120,
  writesPerCustomerMinute: 60,
  jsonBodyLimit: '100kb',
  isProduction: env.isProduction,
  isTest: env.NODE_ENV === 'test',
  accessTtlSeconds: 15 * 60,
  refreshTtlMs: 30 * 24 * 60 * 60 * 1000,
  refreshGraceMs: 30 * 1000,
  otpTtlSeconds: 5 * 60,
  otpResendSeconds: 30,
  otpLength: 4,
  otpMaxAttempts: 5,
  otpPerMobile10Min: 3,
  otpPerMobileDay: 10,
  otpPerIpHour: 20,
  maxAddresses: 20,
};

export function hashOtp(mobile, otp) {
  return createHmac('sha256', customerEnv.otpSecret).update(`${mobile}:${otp}`).digest('hex');
}

/** Problems that make a production deployment unsafe or incomplete. Never includes values. */
export function productionWarnings() {
  const warnings = [];
  for (const name of ['CUSTOMER_JWT_SECRET', 'OTP_HASH_SECRET']) {
    try {
      secret(name);
    } catch (error) {
      warnings.push(error.message);
    }
  }
  const [token, otp] = [process.env.CUSTOMER_JWT_SECRET?.trim(), process.env.OTP_HASH_SECRET?.trim()];
  if (token && token === otp) {
    warnings.push('CUSTOMER_JWT_SECRET and OTP_HASH_SECRET must be different');
  }
  if (customerEnv.smsProvider === 'none' || customerEnv.smsProvider === 'console') {
    warnings.push('No real SMS provider: SMS OTP login will use console/dev OTP');
  }
  if (!customerEnv.mail.isConfigured && customerEnv.mail.mailer !== 'console') {
    warnings.push('Email mail provider (MAIL_MAILER=emailjs, gmail_api, gas, brevo, resend, or smtp) is not fully configured: email OTP delivery will fail');
  }
  if (customerEnv.devDefaultOtp) {
    warnings.push('DEV_DEFAULT_OTP is enabled for testing: disable it and configure a real SMS_PROVIDER before live production launch');
  }
  if (!customerEnv.hasFcmConfig) {
    warnings.push('FCM_SERVICE_ACCOUNT_JSON / FCM_SERVICE_ACCOUNT_FILE is not set: push notifications are off');
  }
  if (!process.env.TRUST_PROXY) {
    warnings.push('TRUST_PROXY is not set: behind a proxy all users share one IP for rate limits');
  }
  return warnings;
}

export default customerEnv;
