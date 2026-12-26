import { z } from 'zod';

export const loginSchema = z
  .object({
    email: z.string().email('Email must be valid').max(191).optional(),
    phone: z.string().min(1, 'Phone is required when email is absent').max(30).optional(),
    password: z.string().min(1, 'Password is required').max(128),
    role: z.enum(['dealer', 'mechanic', 'super_admin']).optional(),
    rememberMe: z.boolean().optional().default(false),
  })
  .refine((value) => Boolean(value.email || value.phone), {
    message: 'Email or phone is required',
    path: ['email'],
  });

export const refreshSchema = z.strictObject({
  refreshToken: z.string().min(1, 'Refresh token is required').max(512),
});

export const changePasswordSchema = z
  .strictObject({
    currentPassword: z.string().min(1, 'Current password is required').max(128),
    newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
    confirmPassword: z.string().min(1, 'Confirm password is required').max(128),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: 'New password and confirmation must match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z
  .strictObject({
    email: z.string().email('Email must be valid').max(191).optional(),
    phone: z.string().min(1, 'Phone is required when email is absent').max(30).optional(),
  })
  .refine((value) => Boolean(value.email || value.phone), {
    message: 'Email or phone is required',
    path: ['email'],
  });

export const resetPasswordSchema = z
  .strictObject({
    token: z.string().min(1, 'Reset token is required').max(512),
    newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
    confirmPassword: z.string().min(1, 'Confirm password is required').max(128),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: 'New password and confirmation must match',
    path: ['confirmPassword'],
  });

export const sessionIdParamSchema = z.object({
  id: z.string().min(1, 'Session id is required').max(64),
});
