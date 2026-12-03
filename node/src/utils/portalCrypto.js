import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import portalEnv from '../config/portalEnv.js';

const VERSION = 'v1';

function encryptionKey() {
  return createHash('sha256').update(portalEnv.settlementEncryptionKey).digest();
}

export function encryptSecret(value) {
  if (value === null || value === undefined || value === '') {
    return value;
  }

  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(String(value), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return [
    VERSION,
    iv.toString('base64url'),
    tag.toString('base64url'),
    encrypted.toString('base64url'),
  ].join(':');
}

export function decryptSecret(value) {
  if (value === null || value === undefined || value === '') {
    return value;
  }

  const parts = String(value).split(':');
  if (parts.length !== 4 || parts[0] !== VERSION) {
    return value;
  }

  const iv = Buffer.from(parts[1], 'base64url');
  const tag = Buffer.from(parts[2], 'base64url');
  const encrypted = Buffer.from(parts[3], 'base64url');
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), iv);
  decipher.setAuthTag(tag);

  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
}
