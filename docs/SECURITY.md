# Security review (Phase 6)

Mapped to OWASP MASVS v2. "App" items are implemented and tested here; "API" items must be enforced by the ASP.NET Core backend.

| Area | Control | Where |
| --- | --- | --- |
| MASVS-STORAGE | Access and refresh tokens only in the OS keystore (`expo-secure-store`), never AsyncStorage | `src/core/storage/secureStorage.ts`, `src/core/auth/session.ts` |
| MASVS-STORAGE | AsyncStorage holds only theme/onboarding preferences and the in-progress workout draft (sets and weights, no identity). The draft is tied to one member, expires after 24 h and is wiped on sign-out | `src/store/preferencesStore.ts`, `src/features/workouts/draftStore.ts` |
| MASVS-STORAGE | Logs redact anything that looks like a credential; console output only in development | `src/core/errors/logger.ts` |
| MASVS-STORAGE | Android backups disabled (`allowBackup: false`) | `app.json` |
| MASVS-CRYPTO / NETWORK | Release builds refuse a non-HTTPS API URL at start-up | `assertSecureConfig` in `src/core/config/env.ts` |
| MASVS-AUTH | Short-lived access tokens, proactive refresh, single-flight refresh, refresh-token rotation, session cleared on refresh failure | `src/core/api/client.ts` |
| MASVS-AUTH (API) | Refresh tokens are one-time use; reuse revokes the token family. Logout revokes server-side | Server |
| MASVS-AUTH (API) | Tenant (gym) is derived from the token; the app never sends a gym ID that the server trusts | Server (see `API_CONTRACT.md`) |
| MASVS-PLATFORM | Notification links follow an allowlist of in-app routes; external URLs are ignored | `src/features/notifications/links.ts` |
| MASVS-PLATFORM | Payment pages open only for `https` URLs created by the server, in an auth session; no card data in the app | `src/features/payments/status.ts`, `InvoiceScreen.tsx` |
| MASVS-PLATFORM | Unused Android permissions blocked (microphone, legacy storage, overlay). Camera permission text explains QR use | `app.json` |
| MASVS-CODE | Demo API and demo credentials are compiled out of production bundles; CI fails if they appear | `src/core/config/mockModule.ts`, `.github/workflows/ci.yml` |
| MASVS-CODE | Input validated with Zod on every form; server errors mapped to fields | `src/features/*/schemas.ts` |
| Business logic (API) | QR check-in is decided only by the server (code, branch, membership state, duplicates). Member pass tokens are server-signed and expire in about 60 s | `API_CONTRACT.md` |
| Business logic (API) | Workout uploads are idempotent on `clientSessionId`; invoice amounts come only from the server | `API_CONTRACT.md` |

## Not done in the app (decisions for the team)

- **Screenshot blocking on the member pass** (`expo-screen-capture`): not added. The pass rotates every ~60 s, so a screenshot is useless soon after. Add it if the gym wants stricter control.
- **Certificate pinning**: not added; it needs the production certificate chain and a rotation plan. Recommended once the API domain is final.
- **Jailbreak/root detection**: not added; low value for a gym member app and easy to bypass.
- **Crash reporting**: `setLogSink()` is ready. Add Sentry with a DSN from EAS secrets; the logger already redacts context.
- **Push notifications**: the inbox works without them. Adding `expo-notifications` needs Firebase/APNs credentials.
