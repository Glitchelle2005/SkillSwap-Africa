import { z } from 'zod';

export const HANDLE_REGEX = /^[a-zA-Z0-9_]{3,30}$/;

export const registerBodySchema = z.object({
  handle: z
    .string()
    .trim()
    .transform((val) => (val.startsWith('@') ? val.slice(1) : val))
    .refine((val) => HANDLE_REGEX.test(val), {
      message: 'Handle must be 3–30 characters using only letters, numbers, and underscores',
    }),
  email: z
    .string()
    .trim()
    .email('Please provide a valid email address')
    .transform((val) => val.toLowerCase()),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password cannot exceed 128 characters'),
});

export const loginBodySchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email or @handle is required')
    .transform((val) => (val.startsWith('@') ? val.slice(1) : val)),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordBodySchema = z.object({
  email: z
    .string()
    .trim()
    .email('Please provide a valid email address')
    .transform((val) => val.toLowerCase()),
});

export const resetPasswordBodySchema = z.object({
  token: z.string().trim().min(16, 'Valid reset token is required'),
  password: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(128, 'Password cannot exceed 128 characters'),
});

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
export type ForgotPasswordBody = z.infer<typeof forgotPasswordBodySchema>;
export type ResetPasswordBody = z.infer<typeof resetPasswordBodySchema>;
