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

## Gyms (Phase 2)

| Method | Path | Body / query | 2xx response |
| --- | --- | --- | --- |
| POST | `/gyms/invitations/resolve` | `{ code }` | `{ code, gym: GymDetail, branchId?: string \| null }` (404 with `errors.Code` if unknown) |
| GET | `/gyms?q=` | `q` ≥ 2 chars | `GymSummary[]` — only gyms that accept public join requests |
| GET | `/gyms/{gymId}` | — | `GymDetail` |
| POST | `/members/me/gym-memberships` | `{ gymId, branchId, invitationCode? }` | `201 { status: "active", user }` with a valid invitation, `202 { status: "pendingApproval", user }` without |

```ts
type GymSummary = { id: string; name: string; city: string; branchCount: number; logoUrl?: string | null };
type GymDetail = GymSummary & { tagline?: string | null; amenities: string[]; branches: Branch[] };
type Branch = { id: string; name: string; address: string; city: string; openingHours: string };
// AuthUser gains: pendingJoinRequest?: { gymId, gymName, branchName, requestedAt } | null
```

- The server must check that an invitation matches the gym (and branch, when the invitation is branch-bound); return `403` otherwise.
- QR codes encode `trivora://join?code=CODE` or `https://<host>/join/CODE`. The app extracts the code and always resolves it via the API.

## Dashboard, membership and attendance (Phase 3)

All routes are scoped to the authenticated member; the server derives the gym from their membership.

| Method | Path | Body / query | 2xx response |
| --- | --- | --- | --- |
| GET | `/members/me/dashboard` | — | `Dashboard` (membership, todayWorkout, activity, upcomingSession, achievements, announcements, unreadNotifications) |
| GET | `/members/me/membership` | — | `{ current, history, freezeRequests, freezePolicy }` |
| GET | `/members/me/membership/plans` | — | `MembershipPlan[]` (prices in minor units + ISO currency) |
| POST | `/members/me/membership/renewals` | `{ planId }` | `201 { invoiceId, invoiceNumber, amountMinor, currency, status: "awaitingPayment" }`; `409` if an unpaid renewal exists |
| POST | `/members/me/membership/freeze-requests` | `{ startDate, days, reason }` | `201 FreezeRequest`; `400` with field errors; `409` if one is pending |
| GET | `/members/me/attendance/pass` | — | `MemberPass` — `token` is a short-lived (≈60s), server-signed value shown as a QR code |
| GET | `/members/me/attendance?month=YYYY-MM` | — | `{ month, visits, stats }` |
| POST | `/members/me/attendance/check-ins` | `{ gymCode }` | `201 { visit, message }`; `400` unknown code, `403` wrong branch / expired / frozen, `409` already checked in |

Types live in `src/features/{dashboard,membership,attendance}/types.ts`.

- **Check-in is never approved on the device.** The app only forwards the scanned gym code; the server checks the code, branch, membership status and duplicates. The member's own QR pass token must be validated by the gym's scanner against the API, and must expire quickly so screenshots can't be reused.
- `activeCaloriesThisWeek` must be `null` unless it comes from a real source (tracker or logged data). The app never estimates it.
