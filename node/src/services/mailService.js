import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import customerEnv from '../config/customerEnv.js';

let override = null;
let cachedTransporter = null;
let cachedKey = '';
let gmailTokenCache = { cacheKey: '', accessToken: '', expiresAt: 0 };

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

async function getGmailAccessToken(mail, forceRefresh = false) {
  const cacheKey = `${mail.gmailClientId}:${mail.gmailRefreshToken.slice(-8)}`;
  if (!forceRefresh && gmailTokenCache.accessToken && gmailTokenCache.cacheKey === cacheKey && gmailTokenCache.expiresAt > Date.now()) {
    return gmailTokenCache.accessToken;
  }

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: mail.gmailClientId,
      client_secret: mail.gmailClientSecret,
      refresh_token: mail.gmailRefreshToken,
      grant_type: 'refresh_token',
    }).toString(),
    signal: AbortSignal.timeout(10000),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.access_token) {
    console.error(`Gmail OAuth token failed (${response.status}): ${data?.error_description || data?.error || response.statusText}`);
    throw new Error(`Gmail OAuth error: ${response.status}`);
  }

  const ttlSec = Math.max(60, Number(data.expires_in || 3600) - 60);
  gmailTokenCache = {
    cacheKey,
    accessToken: data.access_token,
    expiresAt: Date.now() + ttlSec * 1000,
  };
  return gmailTokenCache.accessToken;
}

function buildGmailRawMime({ from, to, subject, text, html }) {
  const boundary = `vels_${crypto.randomBytes(10).toString('hex')}`;
  const encodedSubject = `=?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`;
  const lines = [
    ...(from ? [`From: ${from}`] : []),
    `To: ${to}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    text,
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    html,
    '',
    `--${boundary}--`,
  ];
  return Buffer.from(lines.join('\r\n'), 'utf8').toString('base64url');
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
  const subject = `${otp} is your Vels Agro verification code`;
  const text = `Your Vels Agro 4-digit OTP to ${actionLabel} is ${otp}. It expires in ${ttlMinutes} minutes. Do not share this code with anyone.`;
  const html = `
      <div style="font-family:Segoe UI,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;background:#ffffff;">
        <div style="color:#009140;font-weight:700;font-size:18px;margin-bottom:8px;">Vels Agro</div>
        <p style="margin:0 0 12px;color:#1e293b;font-size:14px;">Use the 4-digit verification code below to ${actionLabel}:</p>
        <div style="font-size:32px;font-weight:800;letter-spacing:10px;color:#0f172a;background:#f0fdf4;border:1px dashed #16a34a;border-radius:10px;padding:14px 20px;text-align:center;margin:16px 0;">
          ${otp}
        </div>
        <p style="margin:0;color:#64748b;font-size:12px;">This code is valid for ${ttlMinutes} minutes. Never share it with anyone.</p>
      </div>
    `;

  if (mail.mailer === 'emailjs') {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: mail.emailjsServiceId,
        template_id: mail.emailjsTemplateId,
        user_id: mail.emailjsPublicKey,
        accessToken: mail.emailjsPrivateKey,
        template_params: {
          to_email: email,
          subject,
          otp,
          message: text,
          html_body: html,
          from_name: (mail.fromName || 'Vels Agro').replace(/"/g, ''),
        },
      }),
      signal: AbortSignal.timeout(10000),
    });

    const respText = await response.text().catch(() => '');
    if (!response.ok) {
      console.error(`EmailJS failed (${response.status}): ${respText.slice(0, 200) || response.statusText}`);
      throw new Error(`EmailJS error: ${response.status}`);
    }
    return { messageId: `emailjs-${Date.now()}` };
  }

  if (mail.mailer === 'gmail_api') {
    const raw = buildGmailRawMime({
      from: mail.fromAddress ? from : '',
      to: email,
      subject,
      text,
      html,
    });

    for (let attempt = 0; attempt < 2; attempt += 1) {
      const accessToken = await getGmailAccessToken(mail, attempt > 0);
      const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raw }),
        signal: AbortSignal.timeout(10000),
      });

      if (response.status === 401 && attempt === 0) {
        gmailTokenCache.accessToken = '';
        continue;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        console.error(`Gmail API failed (${response.status}): ${data?.error?.message || response.statusText}`);
        throw new Error(`Gmail API error: ${response.status}`);
      }
      return { messageId: data?.id || null };
    }
  }

  if (mail.mailer === 'gas' || mail.mailer === 'webhook') {
    const response = await fetch(mail.webhookUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        secret: mail.webhookSecret,
        to: email,
        subject,
        text,
        html,
        fromName: (mail.fromName || 'Vels Agro').replace(/"/g, ''),
      }),
      signal: AbortSignal.timeout(15000),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data?.ok === false) {
      const errDetail = data?.error || data?.message || response.statusText;
      console.error(`Mail webhook failed (${response.status}): ${errDetail}`);
      throw new Error(`Mail webhook error: ${data?.error || response.status}`);
    }
    return { messageId: data?.messageId || null };
  }

  if (mail.mailer === 'brevo') {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': mail.brevoApiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: (mail.fromName || 'Vels Agro').replace(/"/g, ''),
          email: mail.fromAddress,
        },
        to: [{ email }],
        subject,
        textContent: text,
        htmlContent: html,
      }),
      signal: AbortSignal.timeout(10000),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error(`Brevo email failed (${response.status}): ${data?.message || response.statusText}`);
      throw new Error(`Brevo API error: ${response.status}`);
    }
    return { messageId: data?.messageId || null };
  }

  if (mail.mailer === 'resend') {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${mail.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject,
        text,
        html,
      }),
      signal: AbortSignal.timeout(10000),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error(`Resend email failed (${response.status}): ${data?.message || response.statusText}`);
      throw new Error(`Resend API error: ${response.status}`);
    }
    return { messageId: data?.id || null };
  }

  const info = await getTransporter().sendMail({
    from,
    to: email,
    subject,
    text,
    html,
  });

  return { messageId: info?.messageId || null };
}
