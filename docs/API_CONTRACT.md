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

## Workouts, exercise library, nutrition and progress (Phase 4)

All `/members/me/*` routes are scoped to the authenticated member. The exercise library belongs to the member's gym; the server resolves the tenant from the access token, never from a client parameter.

| Method | Path | Body / query | 2xx response |
| --- | --- | --- | --- |
| GET | `/members/me/workout-plan` | — | `{ plan: WorkoutPlan \| null }` (`null` when no trainer has assigned one) |
| GET | `/members/me/workouts/{id}` | — | `WorkoutDetail` with exercises and planned sets (`weightKg: null` = bodyweight) |
| GET | `/members/me/workout-sessions` | `?limit=` (max 50) | `WorkoutSession[]`, newest first |
| POST | `/members/me/workout-sessions` | `{ clientSessionId, workoutId, startedAt, completedAt, sets[] }` | `201 WorkoutSession`; **idempotent on `clientSessionId`** (a retry returns the original with `200`); `400` when `sets` is empty or invalid; `404` unknown workout |
| GET | `/exercises` | `?search=&muscleGroup=` | `ExerciseSummary[]` |
| GET | `/exercises/{id}` | — | `Exercise` (instructions, tips, primary muscles, optional `thumbnailUrl`) |
| GET | `/members/me/nutrition/days/{YYYY-MM-DD}` | — | `{ date, targets \| null, targetsSetBy, entries[] }` |
| POST | `/members/me/nutrition/entries` | `{ date, mealType, name, calories, proteinG, carbsG, fatG }` | `201 MealEntry`; `400` with field errors |
| DELETE | `/members/me/nutrition/entries/{id}` | — | `204`; `404` if already removed |
| GET | `/members/me/progress` | — | `{ heightCm, measurements[] (oldest first), weeklyWorkouts[8], personalRecords[], workoutsCompleted }` |
| POST | `/members/me/progress/measurements` | `{ recordedOn, weightKg, bodyFatPct?, waistCm?, heightCm? }` | `201 Measurement` (`recordedBy: "member"`); one per day, a second replaces the first |

Types live in `src/features/{workouts,exercises,nutrition,progress}/types.ts`.

- **In-progress workouts are saved on the device** after every change (AsyncStorage key `trivora.workout-draft.v1`), so a crash, phone call or closing the app never loses logged sets. The draft holds only the plan and the reps/weights entered, belongs to one member, expires after 24 hours and is wiped on sign-out. The rest timer stores an end timestamp, so it stays correct when the app is backgrounded.
- **No invented health data.** Charts only plot measurements the member or a trainer recorded. Calories are only what the member logged. BMI is shown only when both height and weight were measured, without health categories, and with a note that it is a screening number, not a diagnosis.
- Personal records come from completed sessions on the server.

## Trainers, appointments, payments, notifications and support (Phase 5)

| Method | Path | Body / query | 2xx response |
| --- | --- | --- | --- |
| GET | `/trainers` | — | `Trainer[]` for the member's gym (tenant from the token) |
| GET | `/trainers/{id}` | — | `Trainer` |
| GET | `/trainers/{id}/availability` | `?date=YYYY-MM-DD` | `Slot[]` (`{ startsAt, available }`) |
| GET | `/members/me/appointments` | — | `Appointment[]` with server-computed `cancellable` |
| POST | `/members/me/appointments` | `{ trainerId, startsAt, note }` | `201 Appointment`; `409 appointments.slot_taken` if someone booked it first |
| POST | `/members/me/appointments/{id}/cancel` | — | `200 Appointment`; `409 appointments.too_late` inside the notice window (12 h) |
| GET | `/members/me/invoices` | — | `InvoiceSummary[]` newest first |
| GET | `/members/me/invoices/{id}` | — | `Invoice` with lines, tax and GSTIN |
| POST | `/members/me/invoices/{id}/payment-sessions` | `{ returnUrl }` | `201 { checkoutUrl, status }`; `409` if already paid |
| GET | `/members/me/notifications` | — | `AppNotification[]` |
| POST | `/members/me/notifications/read` | `{ ids? }` (all when omitted) | `{ unread }` |
| GET | `/members/me/support` | — | `{ gymName, branchName, phone, email, hours, faqs[] }` |
| GET / POST | `/members/me/support/tickets` | `{ category, subject, message }` | `Ticket[]` / `201 Ticket` |

- **Payments never touch card data.** The server creates a checkout with the provider (e.g. Razorpay or Stripe) for the invoice amount it holds; the app only opens the returned `https` page in an auth session and refetches the invoice when the member returns via `trivora://payments/return`. Payment state comes from the provider's webhook to the API, never from the app. If `checkoutUrl` is `null` and the invoice is still due, the app says online payment isn't set up and points to the front desk. The dev/preview mock has no provider, marks the invoice paid immediately and says "Demo data: no money was charged".
- **Notification links** are in-app paths. The app follows only an allowlist of routes (`src/features/notifications/links.ts`) and ignores anything else, including external URLs.
- Push notifications (Expo push tokens, `expo-notifications`) are planned for Phase 6 store builds; the in-app inbox works without them.
