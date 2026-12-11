import { z } from 'zod';

export const STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
];

const mobile = z
  .string()
  .trim()
  .regex(/^(?:\+91)?[6-9]\d{9}$/, 'Enter a 10-digit Indian mobile number like +919800000001 or 9800000001')
  .transform((value) => (value.startsWith('+91') ? value : `+91${value}`));
const otp = z.string().trim().regex(/^\d{4}$/, 'OTP must be 4 digits');
const text = (min, max) => z.string().trim().min(min).max(max);
const email = z.string().trim().max(191).pipe(z.email('Enter a valid email')).transform((value) => value.toLowerCase());
const referralCode = z.string().trim().toUpperCase().min(1).max(20);
const otpChannel = z.enum(['sms', 'email']).optional();

const optionalMobile = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || /^(?:\+91)?[6-9]\d{9}$/.test(value),
    'Enter a 10-digit Indian mobile number like +919800000001 or 9800000001'
  )
  .nullable()
  .optional()
  .transform((value) => {
    const cleaned = (value ?? '').trim();
    if (cleaned === '') return undefined;
    return cleaned.startsWith('+91') ? cleaned : `+91${cleaned}`;
  });

const optionalEmail = z
  .string()
  .trim()
  .max(191)
  .refine((value) => value === '' || z.email().safeParse(value).success, 'Enter a valid email')
  .nullable()
  .optional()
  .transform((value) => {
    const cleaned = (value ?? '').trim().toLowerCase();
    return cleaned === '' ? undefined : cleaned;
  });

const optionalReferralCode = z
  .string()
  .trim()
  .max(20)
  .nullable()
  .optional()
  .transform((value) => {
    const cleaned = (value ?? '').trim().toUpperCase();
    return cleaned === '' ? undefined : cleaned;
  });

function validateOtpTarget(data, ctx) {
  const ch = data.channel ?? (!data.mobile && data.email ? 'email' : 'sms');
  if (ch === 'email' && !data.email) {
    ctx.addIssue({ code: 'custom', path: ['email'], message: 'Email is required when channel is email' });
  }
  if (ch === 'sms' && !data.mobile) {
    ctx.addIssue({ code: 'custom', path: ['mobile'], message: 'Mobile number is required when channel is sms' });
  }
}

export const otpRequestSchema = z
  .strictObject({
    channel: otpChannel,
    mobile: optionalMobile,
    email: optionalEmail,
  })
  .superRefine(validateOtpTarget);

export const otpVerifySchema = z
  .strictObject({
    channel: otpChannel,
    mobile: optionalMobile,
    email: optionalEmail,
    otp,
    deviceLabel: text(1, 180).optional(),
    guestSessionId: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9._-]{8,64}$/, 'Invalid guestSessionId format')
      .optional(),
  })
  .superRefine(validateOtpTarget);

export const referralParamSchema = z.object({ code: referralCode });

export const registerSchema = z
  .strictObject({
    fullName: text(2, 150),
    channel: otpChannel,
    mobile: optionalMobile,
    email: optionalEmail,
    referralCode: optionalReferralCode,
    acceptedTerms: z.literal(true, 'You must agree to the Terms & Conditions and Privacy Policy'),
  })
  .superRefine(validateOtpTarget);

export const refreshSchema = z.strictObject({ refreshToken: z.string().min(20).max(200) });

export const logoutSchema = z.strictObject({ pushToken: text(1, 255).optional(), allDevices: z.boolean().optional() });

const optionalUpper = (re, message) =>
  z
    .string()
    .trim()
    .toUpperCase()
    .transform((v) => (v === '' ? null : v))
    .refine((v) => v === null || re.test(v), message)
    .nullable()
    .optional();

export const profileUpdateSchema = z
  .strictObject({
    fullName: text(2, 150).optional(),
    email: email.nullable().optional(),
    // Business details (GST invoice) shown on the app's Edit Profile screen
    businessName: z.string().trim().max(150).transform((v) => v || null).nullable().optional(),
    gstin: optionalUpper(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, 'Invalid GSTIN'),
    pan: optionalUpper(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Invalid PAN'),
    businessType: z.enum(['FARMER', 'DEALER', 'WORKSHOP', 'CONTRACTOR', 'OTHER']).nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, 'Send at least one field');

export const deletionSchema = z.strictObject({ otp, channel: otpChannel });

export const deviceSchema = z.strictObject({ pushToken: text(1, 255), appVersion: text(1, 20).optional() });

export const addressSchema = z.strictObject({
  fullName: text(2, 150),
  phone: mobile,
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
  addressLine: text(1, 255),
  area: text(1, 150),
  landmark: z.string().trim().max(150).nullable().optional(),
  cityDistrict: text(1, 100),
  state: z.enum(STATES, 'Choose a state from the list'),
  addressType: z.enum(['HOME', 'FARM', 'SHOP', 'WORK']).default('HOME'),
  isDefault: z.boolean().optional(),
});

export const idParamSchema = z.object({
  id: z.string().regex(/^[1-9]\d{0,17}$/, 'Id must be a positive integer').transform((value) => BigInt(value)),
});
