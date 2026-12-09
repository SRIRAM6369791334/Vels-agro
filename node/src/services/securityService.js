import pool from '../config/db.js';

const LOCKOUT_THRESHOLD = 5; // 5 failed attempts per (email, IP)
const ACCOUNT_LOCKOUT_THRESHOLD = 10; // 10 failed attempts per account across any IP
const LOCKOUT_WINDOW_MINUTES = 15; // 15-minute window

const normEmail = (email) => String(email || '').toLowerCase().trim();

export const checkLockout = async (email, ipAddress, userType = null) => {
  const cleanEmail = normEmail(email);
  try {
    let query = `
      SELECT COUNT(*) as failed_count, MAX(attempted_at) as last_attempt
      FROM login_attempts
      WHERE email = ? 
        AND ip_address = ? 
        AND is_successful = FALSE
        AND attempted_at > (NOW() - INTERVAL ? MINUTE)
    `;
    const params = [cleanEmail, ipAddress, LOCKOUT_WINDOW_MINUTES];

    let acctQuery = `
      SELECT COUNT(*) as failed_count, MAX(attempted_at) as last_attempt
      FROM login_attempts
      WHERE email = ?
        AND is_successful = FALSE
        AND attempted_at > (NOW() - INTERVAL ? MINUTE)
    `;
    const acctParams = [cleanEmail, LOCKOUT_WINDOW_MINUTES];

    if (userType) {
      query += ` AND user_type = ?`;
      params.push(userType);
      acctQuery += ` AND user_type = ?`;
      acctParams.push(userType);
    }

    const [[rows], [acctRows]] = await Promise.all([
      pool.query(query, params),
      pool.query(acctQuery, acctParams),
    ]);
    const ipFailed = Number(rows[0]?.failed_count || 0);
    const acctFailed = Number(acctRows[0]?.failed_count || 0);
    const lockedByIp = ipFailed >= LOCKOUT_THRESHOLD;
    const lockedByAcct = acctFailed >= ACCOUNT_LOCKOUT_THRESHOLD;

    if (lockedByIp || lockedByAcct) {
      const refTime = lockedByAcct ? acctRows[0].last_attempt : rows[0].last_attempt;
      const lastAttempt = new Date(refTime);
      const unlockTime = new Date(lastAttempt.getTime() + LOCKOUT_WINDOW_MINUTES * 60 * 1000);
      const remainingMs = Math.max(0, unlockTime.getTime() - Date.now());
      const remainingSeconds = Math.max(1, Math.ceil(remainingMs / 1000));
      const remainingMinutes = Math.max(1, Math.ceil(remainingMs / (60 * 1000)));

      return {
        isLocked: true,
        remainingSeconds,
        remainingMinutes,
        unlockAt: unlockTime.toISOString(),
        message: `Account temporarily locked due to multiple failed attempts. Try again in ${remainingMinutes} minute(s).`
      };
    }

    return { isLocked: false, remainingAttempts: Math.max(0, LOCKOUT_THRESHOLD - ipFailed) };
  } catch (err) {
    console.error('Lockout check error:', err.message);
    return {
      isLocked: true,
      remainingSeconds: 60,
      remainingMinutes: 1,
      message: 'Authentication temporarily unavailable. Please try again shortly.',
    };
  }
};

export const recordLoginAttempt = async (email, ipAddress, userType, isSuccessful) => {
  try {
    const cleanEmail = normEmail(email);
    const query = `
      INSERT INTO login_attempts (email, ip_address, user_type, is_successful, attempted_at)
      VALUES (?, ?, ?, ?, NOW());
    `;
    await pool.query(query, [cleanEmail, ipAddress, userType, isSuccessful]);
  } catch (err) {
    console.error('Failed to record login attempt:', err.message);
  }
};
