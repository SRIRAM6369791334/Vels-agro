// Android push notifications through the Firebase Cloud Messaging HTTP v1 API.
// Push is best effort: sendToCustomer never throws, and device tokens are never logged.
import { readFile } from 'node:fs/promises';
import jwt from 'jsonwebtoken';
import customerEnv from '../config/customerEnv.js';
import { getPrisma } from '../config/prismaClient.js';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/firebase.messaging';
const TIMEOUT_MS = 10_000;
const MAX_ATTEMPTS = 3;
const MAX_WAIT_MS = 10_000;

let http = (url, options) => fetch(url, options);
let sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let cache = {};

/** Tests replace the network and the waiting, and reset the cached credentials. */
export function setPushTransport({ fetchImpl, sleepImpl } = {}) {
  http = fetchImpl ?? ((url, options) => fetch(url, options));
  sleep = sleepImpl ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
  cache = {};
}

async function serviceAccount() {
  const inlineJson = customerEnv.fcmServiceAccountJson;
  const file = customerEnv.fcmServiceAccountFile;
  const sourceKey = inlineJson ? `json:${inlineJson}` : `file:${file}`;

  if (!cache.account || cache.source !== sourceKey) {
    let account;
    if (inlineJson) {
      try {
        const text = inlineJson.trimStart().startsWith('{')
          ? inlineJson
          : Buffer.from(inlineJson, 'base64').toString('utf8');
        account = JSON.parse(text);
      } catch {
        throw new Error('FCM_SERVICE_ACCOUNT_JSON cannot be parsed as valid JSON');
      }
    } else {
      try {
        account = JSON.parse(await readFile(file, 'utf8'));
      } catch {
        // The parser message can quote file content, which holds a private key.
        throw new Error('The Firebase service account file cannot be read as JSON');
      }
    }

    if (!account?.project_id || !account?.client_email || !account?.private_key) {
      throw new Error('The Firebase service account lacks project_id, client_email or private_key');
    }
    account.private_key = String(account.private_key).replace(/\\n/g, '\n');
    cache = { source: sourceKey, account };
  }
  const projectId = process.env.FCM_PROJECT_ID?.trim() || 'velsagro-56f61';
  if (cache.account.project_id !== projectId) {
    throw new Error('Firebase service account does not match the configured mobile project');
  }
  return cache.account;
}

/** OAuth 2.0 service account flow: a signed (RS256) assertion is exchanged for an access token. */
async function accessToken() {
  const account = await serviceAccount();
  if (cache.token && cache.tokenExpiresAt > Date.now()) {
    return cache.token;
  }

  const assertion = jwt.sign({ scope: SCOPE }, account.private_key, {
    algorithm: 'RS256',
    issuer: account.client_email,
    audience: TOKEN_URL,
    expiresIn: 3600,
    ...(account.private_key_id && { keyid: account.private_key_id }),
  });
  const response = await http(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }).toString(),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Firebase sign in failed with status ${response.status}`);
  }
  const body = await response.json();
  cache.token = body.access_token;
  // Renewed one minute early.
  cache.tokenExpiresAt = Date.now() + (Number(body.expires_in || 3600) - 60) * 1000;
  return cache.token;
}

/** FCM accepts only string values in data. */
const stringValues = (data) =>
  Object.fromEntries(Object.entries(data).map(([key, value]) => [key, String(value)]));

async function sendToToken(deviceToken, { title, body, data, welcome }) {
  const account = await serviceAccount();
  const url = `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(account.project_id)}/messages:send`;
  const message = {
    token: deviceToken,
    notification: { title, body },
    ...(data && { data: stringValues(data) }),
    android: {
      priority: 'HIGH',
      notification: {
        sound: 'default',
        notification_priority: 'PRIORITY_HIGH',
        ...(data?.notificationId != null && {
          tag: (welcome ? 'welcome-' : 'notification-') + data.notificationId,
        }),
      },
    },
  };

  let renewed = false;
  for (let attempt = 1; ; attempt += 1) {
    const bearer = await accessToken();
    let response;
    try {
      response = await http(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (err) {
      // FCM might have accepted the request before the response was lost.
      if (welcome) return { status: 'unknown' };
      throw err;
    }
    if (response.ok) {
      return { status: 'sent' };
    }

    const error = (await response.json().catch(() => null))?.error;
    const code = error?.details?.find((detail) => detail.errorCode)?.errorCode ?? error?.status ?? 'UNKNOWN';

    // Only this code means the token is dead. Other errors may be our own configuration.
    if (code === 'UNREGISTERED') {
      return { status: 'unregistered' };
    }
    if (response.status === 401 && !renewed && code !== 'THIRD_PARTY_AUTH_ERROR') {
      renewed = true;
      cache.token = null;
      continue;
    }
    // 429 needs at least a minute, so it is left for a later send instead of waiting here.
    if (welcome) {
      const retry = response.headers.get('retry-after');
      const retryMs = Number.isFinite(Number(retry)) ? Number(retry) * 1000 : Date.parse(retry) - Date.now();
      return { status: 'failed', code: response.status, retryMs: retryMs || 0 };
    }
    if ((response.status === 500 || response.status === 503) && attempt < MAX_ATTEMPTS) {
      const asked = Number(response.headers.get('retry-after')) * 1000;
      const wait = asked > 0 ? asked : 1000 * 2 ** (attempt - 1);
      if (wait <= MAX_WAIT_MS) {
        await sleep(wait);
        continue;
      }
    }
    return { status: 'failed', code: `${response.status} ${code}` };
  }
}

/**
 * Sends one notification to every active device of an active customer.
 * @returns {Promise<{configured: boolean, sent: number, failed: number, removed: number}>}
 */
export async function sendToCustomer(customerId, notification, pushToken) {
  const result = { configured: customerEnv.hasFcmConfig, sent: 0, failed: 0, removed: 0 };
  if (!result.configured) {
    return result;
  }

  try {
    const prisma = getPrisma();
    const customer = await prisma.customer.findUnique({ where: { id: BigInt(customerId) } });
    if (customer?.status !== 'ACTIVE') {
      return result;
    }
    const devices = await prisma.customerDevice.findMany({ where: { customerId: customer.id, isActive: true,
      ...(pushToken && { pushToken }), ...(notification.welcome && { sessionId: notification.welcome }) } });

    for (const device of devices) {
      try {
        const outcome = await sendToToken(device.pushToken, notification);
        if (outcome.status === 'sent') {
          result.sent += 1;
        } else if (outcome.status === 'unknown') {
          result.unknown = true;
        } else if (outcome.status === 'unregistered') {
          await prisma.customerDevice.updateMany({ where: { id: device.id }, data: { isActive: false } });
          result.removed += 1;
        } else {
          result.failed += 1;
          if (notification.welcome) result.retryMs = outcome.retryMs;
          console.error(`Push to device ${device.id} failed: ${outcome.code}`);
        }
      } catch (error) {
        result.failed += 1;
        console.error(`Push to device ${device.id} failed: ${error.message}`);
      }
    }
  } catch (error) {
    console.error('Push sending failed:', error.message);
  }
  return result;
}
