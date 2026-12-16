import { apiClient } from '@/core/api/client';
import { endpoints } from '@/core/api/endpoints';

import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
  OtpChallenge,
  RegisterRequest,
  ResetPasswordRequest,
  VerifyOtpRequest,
  VerifyOtpResponse,
} from './types';

const publicCall = { authenticated: false } as const;

export const authApi = {
  login: (body: LoginRequest, signal?: AbortSignal) =>
    apiClient.post<LoginResponse>(endpoints.auth.login, body, { ...publicCall, signal }),

  register: (body: RegisterRequest, signal?: AbortSignal) =>
    apiClient.post<OtpChallenge>(endpoints.auth.register, body, { ...publicCall, signal }),

  verifyOtp: (body: VerifyOtpRequest, signal?: AbortSignal) =>
    apiClient.post<VerifyOtpResponse>(endpoints.auth.verifyOtp, body, { ...publicCall, signal }),

  resendOtp: (verificationId: string) =>
    apiClient.post<OtpChallenge>(endpoints.auth.resendOtp, { verificationId }, publicCall),

  forgotPassword: (email: string) =>
    apiClient.post<OtpChallenge>(endpoints.auth.forgotPassword, { email }, publicCall),

  resetPassword: (body: ResetPasswordRequest) =>
    apiClient.post<void>(endpoints.auth.resetPassword, body, publicCall),

  me: (signal?: AbortSignal) => apiClient.get<AuthUser>(endpoints.auth.me, { signal }),

  logout: (refreshToken: string) =>
    apiClient.post<void>(endpoints.auth.logout, { refreshToken }, { ...publicCall, timeoutMs: 5_000 }),
};
