import env from './env.js';

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function durationToMs(value) {
  const match = /^(\d+)(ms|s|m|h|d)$/.exec(String(value));
  if (!match) {
    throw new Error(`Invalid duration value: ${value}`);
  }

  const multipliers = {
    ms: 1,
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return Number(match[1]) * multipliers[match[2]];
}

const jwtAccessTtl = required('JWT_ACCESS_TTL', env.JWT.EXPIRES_IN);
const jwtRefreshTtlSession = required('JWT_REFRESH_TTL_SESSION', '1d');
const jwtRefreshTtlRemember = required('JWT_REFRESH_TTL_REMEMBER', '30d');
const passwordResetTtl = required('PASSWORD_RESET_TTL', '1h');

const portalEnv = {
  accessSecret: env.JWT.SECRET,
  refreshSecret: required('JWT_REFRESH_SECRET'),
  accessTtl: jwtAccessTtl,
  refreshTtlSession: jwtRefreshTtlSession,
  refreshTtlRemember: jwtRefreshTtlRemember,
  passwordResetTtl,
  accessTtlMs: durationToMs(jwtAccessTtl),
  refreshTtlSessionMs: durationToMs(jwtRefreshTtlSession),
  refreshTtlRememberMs: durationToMs(jwtRefreshTtlRemember),
  passwordResetTtlMs: durationToMs(passwordResetTtl),
  bcryptRounds: Number(required('BCRYPT_ROUNDS', '12')),
  frontendUrl: required('FRONTEND_URL', env.CLIENT_URL.split(',')[0].trim()),
  settlementEncryptionKey: required('SETTLEMENT_ENCRYPTION_KEY'),
  nodeEnv: env.NODE_ENV,
};

export default portalEnv;
