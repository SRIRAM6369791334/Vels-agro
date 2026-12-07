import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import customerEnv from '../config/customerEnv.js';

const ACCESS = 'customer-access';

function sign(claims, subject, expiresIn) {
  return jwt.sign(claims, customerEnv.tokenSecret, {
    algorithm: 'HS256',
    subject,
    expiresIn,
    issuer: customerEnv.tokenIssuer,
    audience: customerEnv.tokenAudience,
  });
}

function verify(token, tokenType) {
  const payload = jwt.verify(token, customerEnv.tokenSecret, {
    algorithms: ['HS256'],
    issuer: customerEnv.tokenIssuer,
    audience: customerEnv.tokenAudience,
  });
  if (payload.tokenType !== tokenType) {
    throw new Error('Invalid token type');
  }
  return payload;
}

export const signAccessToken = (customerId, sessionId) =>
  sign({ tokenType: ACCESS, sessionId }, String(customerId), customerEnv.accessTtlSeconds);

export const verifyAccessToken = (token) => verify(token, ACCESS);

export const newRefreshToken = () => randomBytes(48).toString('base64url');

export const sha256 = (value) => createHash('sha256').update(value).digest('hex');
