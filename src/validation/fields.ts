import { z } from 'zod';

/** Shared field validators. Messages are member-facing copy. */
export const emailField = z
  .string()
  .trim()
  .min(1, 'Enter your email address.')
  .max(254, 'That email address is too long.')
  .pipe(z.email('Enter a valid email address.'))
  .transform((v) => v.toLowerCase());

/** Sign-in only checks presence: strength rules belong to registration. */
export const loginPasswordField = z.string().min(1, 'Enter your password.');

export const PASSWORD_RULES = [
  { test: (v: string) => v.length >= 8, label: 'At least 8 characters' },
  { test: (v: string) => /[A-Z]/.test(v) && /[a-z]/.test(v), label: 'Upper and lowercase letters' },
  { test: (v: string) => /\d/.test(v), label: 'At least one number' },
  { test: (v: string) => /[^A-Za-z0-9]/.test(v), label: 'At least one symbol' },
] as const;

export const newPasswordField = z
  .string()
  .max(128, 'Password must be 128 characters or fewer.')
  .refine((v) => PASSWORD_RULES.every((r) => r.test(v)), 'Use 8+ characters with upper and lowercase letters, a number and a symbol.');

export const personNameField = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter your ${label}.`)
    .max(50, `${label[0].toUpperCase()}${label.slice(1)} must be 50 characters or fewer.`)
    .regex(/^[\p{L}][\p{L}' .-]*$/u, `Enter a valid ${label}.`);

/** Accepts local or international format; normalised to digits with optional leading +. */
export const phoneField = z
  .string()
  .trim()
  .min(1, 'Enter your mobile number.')
  .transform((v) => v.replace(/[\s()-]/g, ''))
  .refine((v) => /^\+?[1-9]\d{9,14}$/.test(v), 'Enter a valid mobile number with country code, e.g. +91 98765 43210.');

export const otpField = (length = 6) =>
  z
    .string()
    .length(length, `Enter the ${length}-digit code.`)
    .regex(/^\d+$/, 'The code contains digits only.');
