# Roadmap

| Phase | Scope | Status |
| --- | --- | --- |
| 1 Foundation | Expo/TS setup, architecture, theme, components, navigation, API + auth foundation, Splash, Welcome, Onboarding, Login, Register, OTP, Forgot/Reset password | ✅ Done |
| 2 Authentication | Gym selection: invitation code, QR scan, gym search, branch choice, join confirmation, pending-approval state | ✅ Done |
| 3 Core | Home dashboard, membership (renew, freeze, history), digital QR pass, QR check-in, attendance stats | ✅ Done |
| 4 Fitness | Workout plans/player, exercise library, nutrition, progress | |
| 5 Business | Trainers, appointments, payments, notifications, support | |
| 6 Production | Maestro E2E, performance, security review, accessibility audit, store builds | |

## Known issues / open items after Phase 1

- Fitness photography: welcome/onboarding use vector brand artwork. Pass licensed photos to `BrandArtwork image={…}` when available.
- Terms of Service / Privacy Policy links need real URLs (currently plain text on Register).
- Workout and Progress tabs show an "In development" panel until Phase 4.
- Members without a gym are routed to gym setup after sign-in; members whose join request is pending see a status screen.
- Verified on web (Chrome, 390×844) and via iOS/Android bundle export; not yet run on physical devices.
- Crash reporting: `setLogSink()` is ready for Sentry/Crashlytics in Phase 6.
- Maestro flows are not written yet (Phase 6).
