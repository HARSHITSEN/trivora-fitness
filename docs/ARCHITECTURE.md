# Architecture

## Layers

```
src/
  app/                  Expo Router routes only (thin files that re-export feature screens)
    _layout.tsx         Fonts, providers, splash, auth-guarded root stack
    (onboarding)/       welcome, onboarding
    (auth)/             login, register, verify-otp, forgot-password, reset-password
    (tabs)/             index (Home), workout, check-in, progress, profile
  core/                 Framework-level code, no UI
    api/                API client, endpoints, error normalisation, TanStack Query client
    auth/               Session (tokens), auth API, auth store, types
    config/             Environment config + release safety checks
    errors/             AppError + safe (redacting) logger
    mock/               DEV-ONLY mock transport (never loaded unless explicitly enabled)
    storage/            SecureStore (secrets) and AsyncStorage (preferences)
    theme/              Tokens, ThemeProvider, makeStyles
  features/<feature>/   Self-contained modules: screens/, hooks, schemas, helpers
  components/
    ui/                 Design-system primitives (Button, TextField, Card, ProgressRing…)
    forms/              React Hook Form bindings and form widgets
    feedback/           Empty / error / offline / permission states, toasts
    layouts/            Screen, AuthLayout, TabScreen, AppProviders
    navigation/         Custom floating TabBar
    brand/              Logo, BrandArtwork, BrandSplash
  hooks/ services/ store/ validation/ types/
```

Routes live in `src/app` (Expo SDK 58 convention) rather than a root `app/` folder.

## Navigation and auth gating

The root stack uses `Stack.Protected`:

- `signedIn` → `(tabs)`
- `!signedIn` → `(onboarding)` and `(auth)`

Changing `useAuthStore().status` is the only thing needed to move between the
signed-in and signed-out experiences; screens never navigate to the app manually.

## Data flow

```
Screen → feature hook (useMutation/useQuery) → core/auth/authApi → apiClient → Transport (fetch | dev mock)
```

- **API client** (`core/api/client.ts`): versioned base URL (`/api/v1`), JSON,
  timeouts, caller cancellation (`AbortSignal`), bearer token, proactive refresh
  when the access token is within 30s of expiry, and single-flight refresh on 401
  followed by one retry. A rejected refresh clears the session and signs out;
  network failures during refresh do not.
- **Errors**: every failure becomes an `AppError` with a `kind`
  (`network | timeout | unauthorized | forbidden | validation | …`). ASP.NET
  `ProblemDetails` field errors are camel-cased and attached to form fields.
- **TanStack Query**: offline-first queries, retries only for retryable errors,
  NetInfo-driven online state and AppState-driven refetch on focus.

## Security (OWASP MASVS references)

| Concern | Implementation |
| --- | --- |
| Token storage (STORAGE-1) | SecureStore, `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`; web keeps tokens in memory only |
| Logs (STORAGE-2) | `logger` redacts password/token/otp/code/authorization keys |
| Transport (NETWORK-1) | `assertSecureConfig` refuses non-HTTPS API URLs in release builds |
| Auth (AUTH-1/2) | JWT + rotating refresh tokens; logout revokes refresh token server-side |
| Tenant isolation | The client never sends a trusted tenant ID; gyms come from the server's view of the token |
| Reset tokens | Held in memory only, never in URLs or storage |
| Backups | `android.allowBackup = false` |
| Mock API | Forced off when `__DEV__` is false |
