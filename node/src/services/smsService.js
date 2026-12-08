import customerEnv from '../config/customerEnv.js';

let override = null;

/** Tests replace the sender to capture the OTP. */
export function setSmsSender(sender) {
  override = sender;
}

/**
 * The SMS provider is not chosen yet (OQ-02). `SMS_PROVIDER=console` prints the
 * OTP for local development only; every other setting refuses to send.
 */
export async function sendOtpSms(mobile, otp) {
  if (override) {
    return override(mobile, otp);
  }
  if (customerEnv.smsProvider === 'console' && (!customerEnv.isProduction || Boolean(customerEnv.devDefaultOtp))) {
    console.log(`[DEV ONLY] OTP for ${mobile}: ${otp}`);
    return { messageId: null };
  }
  throw new Error('No SMS provider is configured');
}
