import { useMutation } from '@tanstack/react-query';

import { authApi, useAuthStore, type AuthResult, type OtpPurpose } from '@/core/auth';

import type { LoginForm, RegisterForm } from './schemas';
import { loginSchema, registerSchema } from './schemas';

export function useLogin() {
  const completeSignIn = useAuthStore((s) => s.completeSignIn);
  return useMutation({
    mutationFn: async (form: LoginForm) => {
      const body = loginSchema.parse(form);
      return authApi.login(body);
    },
    onSuccess: async (res) => {
      if (res.status === 'authenticated') await completeSignIn(res);
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (form: RegisterForm) => {
      const { firstName, lastName, email, phoneNumber, password, acceptedTerms } = registerSchema.parse(form);
      return authApi.register({ firstName, lastName, email, phoneNumber, password, acceptedTerms });
    },
  });
}

export function useVerifyOtp() {
  const completeSignIn = useAuthStore((s) => s.completeSignIn);
  return useMutation({
    mutationFn: (vars: { verificationId: string; code: string; purpose: OtpPurpose }) => authApi.verifyOtp(vars),
    onSuccess: async (res) => {
      if (res.purpose !== 'passwordReset') await completeSignIn(res as AuthResult);
    },
  });
}

export function useResendOtp() {
  return useMutation({ mutationFn: (verificationId: string) => authApi.resendOtp(verificationId) });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: (email: string) => authApi.forgotPassword(email) });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (vars: { resetToken: string; newPassword: string }) => authApi.resetPassword(vars),
  });
}
