import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import portalEnv from '../config/portalEnv.js';

export function signAccessToken(user, sessionId) {
  return jwt.sign(
    {
      role: user.role,
      sessionId,
      tokenType: 'portal-access',
    },
    portalEnv.accessSecret,
    {
      algorithm: 'HS256',
      subject: String(user.id),
      expiresIn: portalEnv.accessTtl,
    },
  );
}

export function verifyAccessToken(token) {
  const payload = jwt.verify(token, portalEnv.accessSecret, { algorithms: ['HS256'] });
  if (payload.tokenType !== 'portal-access') {
    throw new Error('Invalid token type');
  }
  return payload;
}

export function generateRefreshToken() {
  return randomBytes(48).toString('hex');
}

export function hashRefreshToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export function hashResetToken(token) {
  return createHash('sha256').update(token).digest('hex');
}
