import { z } from 'zod';

export const loginSchema = z
  .object({
    email: z.string().email('Email must be valid').optional(),
    phone: z.string().min(1, 'Phone is required when email is absent').optional(),
    password: z.string().min(1, 'Password is required'),
    rememberMe: z.boolean().optional().default(false),
  })
  .refine((value) => Boolean(value.email || value.phone), {
    message: 'Email or phone is required',
    path: ['email'],
  });

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: 'New password and confirmation must match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z
  .object({
    email: z.string().email('Email must be valid').optional(),
    phone: z.string().min(1, 'Phone is required when email is absent').optional(),
  })
  .refine((value) => Boolean(value.email || value.phone), {
    message: 'Email or phone is required',
    path: ['email'],
  });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Reset token is required'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: 'New password and confirmation must match',
    path: ['confirmPassword'],
  });

export const sessionIdParamSchema = z.object({
  id: z.string().min(1, 'Session id is required'),
});
