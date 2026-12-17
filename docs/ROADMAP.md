# Roadmap

| Phase | Scope | Status |
| --- | --- | --- |
| 1 Foundation | Expo/TS setup, architecture, theme, components, navigation, API + auth foundation, Splash, Welcome, Onboarding, Login, Register, OTP, Forgot/Reset password | ✅ Done |
| 2 Authentication | Gym selection: invitation code, QR scan, gym search, branch choice, join confirmation, pending-approval state | ✅ Done |
| 3 Core | Home dashboard, membership (renew, freeze, history), digital QR pass, QR check-in, attendance stats | ✅ Done |
| 4 Fitness | Workouts tab and plan, workout player (rest timer, saved progress, idempotent upload), exercise library, nutrition log, progress charts and measurements | ✅ Done |
| 5 Business | Trainers and booking, sessions with cancellation window, invoices and hosted-checkout payments, notification inbox with bell badge, help & support with tickets | ✅ Done |
| 6 Production | Security review (mock stripped from release bundles, CI guard), accessibility audit and fixes, offline banner, Maestro flows, EAS profiles, CI on pull requests, release docs | ✅ Done (Maestro flows written, not yet run on a device) |

## Known issues / open items after Phase 1

- Fitness photography: welcome/onboarding use vector brand artwork. Pass licensed photos to `BrandArtwork image={…}` when available.
- Terms of Service / Privacy Policy links need real URLs (currently plain text on Register).
- Exercise thumbnails fall back to a muscle-group icon until the gym uploads demo images (`thumbnailUrl`).
- Charts are custom SVG (no chart library); they support touch/drag and hover inspection, and each has a list or table view below it.
- Members without a gym are routed to gym setup after sign-in; members whose join request is pending see a status screen.
- Verified on web (Chrome, 390×844) and via iOS/Android bundle export; not yet run on physical devices.
- Crash reporting: `setLogSink()` is ready; add a Sentry DSN before release (see `SECURITY.md`).
- Maestro flows are written but not yet run (no emulator in the build environment).
