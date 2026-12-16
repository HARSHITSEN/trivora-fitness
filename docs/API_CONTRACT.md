# API contract expected by the app (ASP.NET Core)

Base: `{EXPO_PUBLIC_API_URL}/api/v1`. JSON, camelCase. Errors use RFC 7807
`ProblemDetails` / `ValidationProblemDetails`, optionally with a `code` string.

## Auth

| Method | Path | Body | 2xx response |
| --- | --- | --- | --- |
| POST | `/auth/login` | `{ email, password }` | `{ status: "authenticated", session, user }` or `{ status: "otpRequired", verificationId, destination, resendAfterSeconds, expiresInSeconds }` |
| POST | `/auth/register` | `{ firstName, lastName, email, phoneNumber, password, acceptedTerms }` | `OtpChallenge` |
| POST | `/auth/otp/verify` | `{ verificationId, code, purpose: "registration"\|"login"\|"passwordReset" }` | `{ purpose, session, user }` or `{ purpose: "passwordReset", resetToken }` |
| POST | `/auth/otp/resend` | `{ verificationId }` | `OtpChallenge` (new `verificationId`) |
| POST | `/auth/password/forgot` | `{ email }` | `OtpChallenge` — must not reveal whether the account exists |
| POST | `/auth/password/reset` | `{ resetToken, newPassword }` | `204` |
| POST | `/auth/refresh` | `{ refreshToken }` | `Session` — rotate: old refresh token becomes invalid |
| POST | `/auth/logout` | `{ refreshToken }` | `204` — revoke |
| GET | `/auth/me` | — (Bearer) | `AuthUser` |

```ts
type Session = { accessToken: string; refreshToken: string; accessTokenExpiresAt: string /* ISO */ };
type AuthUser = {
  id: string; firstName: string; lastName: string; email: string;
  phoneNumber?: string | null; avatarUrl?: string | null; isPhoneVerified: boolean;
  gyms: { gymId: string; gymName: string; branchId: string; branchName: string }[];
  activeGymId?: string | null;
};
```

## Server-side requirements

- Rate-limit login, OTP verify/resend and forgot-password (`429` is handled by the app).
- OTP: 6 digits, short expiry, attempt limits, bound to `verificationId`.
- Refresh token reuse detection should revoke the whole token family.
- Every tenant-scoped endpoint must derive gym/branch from the authenticated
  member's memberships, never from a client-supplied ID alone.
