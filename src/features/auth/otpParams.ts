import type { OtpChallenge, OtpPurpose } from '@/core/auth';

/** Route params for the OTP screen (all values are strings in the URL). */
export type OtpRouteParams = {
  verificationId: string;
  destination: string;
  purpose: OtpPurpose;
  resendAfter: string;
};

export function toOtpParams(challenge: OtpChallenge, purpose: OtpPurpose): OtpRouteParams {
  return {
    verificationId: challenge.verificationId,
    destination: challenge.destination,
    purpose,
    resendAfter: String(challenge.resendAfterSeconds),
  };
}
