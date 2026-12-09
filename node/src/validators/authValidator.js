import { z } from 'zod';

export const loginSchema = z
  .object({
    email: z
      .string({ required_error: 'Email is required' })
      .trim()
      .email('Please enter a valid email address (e.g., user@example.com)')
      .max(191, 'Email cannot exceed 191 characters'),
    password: z
      .string({ required_error: 'Password is required' })
      .min(1, 'Password cannot be empty')
      .max(128, 'Password cannot exceed 128 characters')
  })
  .strict(); // Disallows unexpected extra fields

export const updateProfileSchema = z
  .object({
    first_name: z.string().trim().min(1).max(100).optional(),
    last_name: z.string().trim().max(100).optional(),
    name: z.string().trim().min(1).max(150).optional(),
    phone: z.string().trim().max(20).optional(),
    job_title: z.string().trim().max(100).optional(),
    jobTitle: z.string().trim().max(100).optional(),
  })
  .strict();
