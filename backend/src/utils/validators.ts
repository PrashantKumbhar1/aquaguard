import { z } from 'zod';

export const emailSchema = z.string().email('Invalid email format').max(255);
// Standard Indian 10-digit phone number regex
export const phoneSchema = z.string().regex(/^[6-9]\d{9}$/, 'Invalid 10-digit Indian phone number').max(10);

export const otpRequestSchema = z.object({
  identifier: z.string().min(1, 'Identifier is required'),
  type: z.enum(['email', 'phone'])
});

export const otpVerifySchema = z.object({
  identifier: z.string(),
  code: z.string().length(6, 'OTP must be exactly 6 digits'),
  name: z.string().min(2).max(50).optional()
});

export const userUpdateSchema = z.object({
  name: z.string().min(2).max(50).optional(),
});

export const isValidEmail = (identifier: string): boolean => {
  return emailSchema.safeParse(identifier).success;
};

export const isValidPhone = (identifier: string): boolean => {
  return phoneSchema.safeParse(identifier).success;
};
