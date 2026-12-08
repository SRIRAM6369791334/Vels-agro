import nodemailer from 'nodemailer';
import customerEnv from '../config/customerEnv.js';

let override = null;
let cachedTransporter = null;
let cachedKey = '';

/** Tests replace the mail sender to capture outgoing OTP emails without network access. */
export function setMailSender(sender) {
  override = sender;
}

function getTransporter() {
  const { host, port, username, password, encryption, scheme } = customerEnv.mail;
  const key = `${host}:${port}:${username}:${encryption}:${scheme}`;
  if (cachedTransporter && cachedKey === key) {
    return cachedTransporter;
  }

  const useImplicitTls = port === 465 || encryption === 'ssl' || scheme === 'smtps';
  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure: useImplicitTls,
    ...(encryption === 'tls' && !useImplicitTls ? { requireTLS: true } : {}),
    auth: { user: username, pass: password },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  cachedKey = key;
  return cachedTransporter;
}

export async function sendOtpEmail(email, otp, purpose = 'LOGIN') {
  if (override) {
    return override(email, otp, purpose);
  }

  const mail = customerEnv.mail;
  if (mail.mailer === 'console' && !customerEnv.isProduction) {
    console.log(`[DEV ONLY] Email OTP (${purpose}) for ${email}: ${otp}`);
    return { messageId: null };
  }

  if (!mail.isConfigured) {
    throw new Error('No SMTP mail provider is configured');
  }

  const actionLabel = purpose === 'REGISTER' ? 'create your account' : 'sign in';
  const ttlMinutes = Math.round(customerEnv.otpTtlSeconds / 60);
  const from = mail.fromName ? `"${mail.fromName.replace(/"/g, '')}" <${mail.fromAddress}>` : mail.fromAddress;

  const info = await getTransporter().sendMail({
    from,
    to: email,
    subject: `${otp} is your Vels Agro verification code`,
    text: `Your Vels Agro 4-digit OTP to ${actionLabel} is ${otp}. It expires in ${ttlMinutes} minutes. Do not share this code with anyone.`,
    html: `
      <div style="font-family:Segoe UI,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;background:#ffffff;">
        <div style="color:#009140;font-weight:700;font-size:18px;margin-bottom:8px;">Vels Agro</div>
        <p style="margin:0 0 12px;color:#1e293b;font-size:14px;">Use the 4-digit verification code below to ${actionLabel}:</p>
        <div style="font-size:32px;font-weight:800;letter-spacing:10px;color:#0f172a;background:#f0fdf4;border:1px dashed #16a34a;border-radius:10px;padding:14px 20px;text-align:center;margin:16px 0;">
          ${otp}
        </div>
        <p style="margin:0;color:#64748b;font-size:12px;">This code is valid for ${ttlMinutes} minutes. Never share it with anyone.</p>
      </div>
    `,
  });

  return { messageId: info?.messageId || null };
}
