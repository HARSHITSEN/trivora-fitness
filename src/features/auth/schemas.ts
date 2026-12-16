import { z } from 'zod';

import {
  emailField,
  loginPasswordField,
  newPasswordField,
  otpField,
  personNameField,
  phoneField,
} from '@/validation/fields';

export const loginSchema = z.object({
  email: emailField,
  password: loginPasswordField,
});
export type LoginForm = z.input<typeof loginSchema>;

export const registerSchema = z
  .object({
    firstName: personNameField('first name'),
    lastName: personNameField('last name'),
    email: emailField,
    phoneNumber: phoneField,
    password: newPasswordField,
    confirmPassword: z.string().min(1, 'Confirm your password.'),
    acceptedTerms: z.boolean().refine((v) => v, 'Please accept the Terms and Privacy Policy to continue.'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: "Passwords don't match.",
  });
export type RegisterForm = z.input<typeof registerSchema>;

export const otpSchema = z.object({ code: otpField(6) });
export type OtpForm = z.input<typeof otpSchema>;

export const forgotPasswordSchema = z.object({ email: emailField });
export type ForgotPasswordForm = z.input<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    newPassword: newPasswordField,
    confirmPassword: z.string().min(1, 'Confirm your new password.'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ['confirmPassword'],
    message: "Passwords don't match.",
  });
export type ResetPasswordForm = z.input<typeof resetPasswordSchema>;
