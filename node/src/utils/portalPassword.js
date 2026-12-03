import bcrypt from 'bcryptjs';
import portalEnv from '../config/portalEnv.js';

export function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, portalEnv.bcryptRounds);
}

export function comparePassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}
