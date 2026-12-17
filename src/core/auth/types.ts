import type { Session } from './session';

/**
 * Gym memberships the server says this member belongs to. The client only
 * *displays* these; every API call is authorised server-side against the
 * token's claims, never against an ID supplied by the app.
 */
export type MemberGym = {
  gymId: string;
  gymName: string;
  branchId: string;
  branchName: string;
};

export type AuthUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string | null;
  avatarUrl?: string | null;
  isPhoneVerified: boolean;
  gyms: MemberGym[];
  activeGymId?: string | null;
  /** A join request made without an invitation, awaiting gym approval. */
  pendingJoinRequest?: PendingJoinRequest | null;
};

export type PendingJoinRequest = {
  gymId: string;
  gymName: string;
  branchName: string;
  requestedAt: string;
};

export type AuthResult = {
  session: Session;
  user: AuthUser;
};

export type OtpPurpose = 'registration' | 'login' | 'passwordReset';

export type OtpChallenge = {
  verificationId: string;
  /** Masked destination, e.g. "+91 ••••• ••210". */
  destination: string;
  /** Seconds until a new code may be requested. */
  resendAfterSeconds: number;
  /** Seconds until this code expires. */
  expiresInSeconds: number;
};

export type LoginRequest = { email: string; password: string };

export type LoginResponse =
  | ({ status: 'authenticated' } & AuthResult)
  | ({ status: 'otpRequired' } & OtpChallenge);

export type RegisterRequest = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  acceptedTerms: boolean;
};

export type VerifyOtpRequest = {
  verificationId: string;
  code: string;
  purpose: OtpPurpose;
};

export type VerifyOtpResponse =
  | ({ purpose: 'registration' | 'login' } & AuthResult)
  | { purpose: 'passwordReset'; resetToken: string };

export type ResetPasswordRequest = { resetToken: string; newPassword: string };
