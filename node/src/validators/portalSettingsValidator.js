import { z } from 'zod';

export const dealershipCodeParamSchema = z.object({
  dealerCode: z.string().min(1, 'Dealer code is required'),
});

export const dealershipUpdateSchema = z
  .object({
    tradeName: z.string().min(1).max(180).optional(),
    legalName: z.string().min(1).max(180).optional(),
    gstin: z.string().max(20).optional(),
    category: z.string().max(100).optional(),
    address: z.string().min(1).max(255).optional(),
    city: z.string().min(1).max(100).optional(),
    state: z.string().min(1).max(80).optional(),
    pin: z.string().min(1).max(10).optional(),
    hubPhone: z.string().max(30).optional(),
    hubEmail: z.string().email('Hub email must be valid').max(255).optional(),
    territory: z.string().max(255).optional(),
    serviceBays: z.string().max(150).optional(),
    sparesArea: z.string().max(150).optional(),
    certification: z.string().max(100).optional(),
    workingHours: z.string().max(180).optional(),
    emergencyHotline: z.string().max(30).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one dealership field is required',
    path: ['tradeName'],
  });

export const settlementIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Settlement account id must be a positive integer'),
});

export const settlementUpdateSchema = z
  .object({
    accountNumber: z.string().min(1).max(50).optional(),
    holderName: z.string().min(1).max(180).optional(),
    bankName: z.string().min(1).max(120).optional(),
    branch: z.string().max(180).optional(),
    ifsc: z.string().min(1).max(20).optional(),
    accountType: z.string().min(1).max(80).optional(),
    upiId: z.string().max(120).optional(),
    autoSchedule: z.string().max(80).optional(),
    minThreshold: z.coerce.number().min(0).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one settlement field is required',
    path: ['accountNumber'],
  });

export const salesTargetPeriodParamSchema = z.object({
  period: z.string().regex(/^\d{4}-\d{2}$/, 'Period must use YYYY-MM format'),
});

export const salesTargetUpdateSchema = z.object({
  targetAmount: z.coerce.number().positive('Target amount must be greater than zero'),
  userId: z.coerce.number().int().positive().optional(),
});
