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
const email = z.string().trim().max(191).pipe(z.email('Enter a valid email'));
const referralCode = z.string().trim().toUpperCase().min(1).max(20);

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

export const otpRequestSchema = z.strictObject({ mobile });

export const otpVerifySchema = z.strictObject({ mobile, otp, deviceLabel: text(1, 180).optional() });

export const referralParamSchema = z.object({ code: referralCode });

export const registerSchema = z.strictObject({
  fullName: text(2, 150),
  mobile,
  email: optionalEmail,
  referralCode: optionalReferralCode,
  acceptedTerms: z.literal(true, 'You must agree to the Terms & Conditions and Privacy Policy'),
});

export const refreshSchema = z.strictObject({ refreshToken: z.string().min(20).max(200) });

export const logoutSchema = z.strictObject({ pushToken: text(1, 255).optional() });

export const profileUpdateSchema = z
  .strictObject({ fullName: text(2, 150).optional(), email: email.nullable().optional() })
  .refine((value) => Object.keys(value).length > 0, 'Send at least one field');

export const deletionSchema = z.strictObject({ otp });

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
