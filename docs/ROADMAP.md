# Roadmap

| Phase | Scope | Status |
| --- | --- | --- |
| 1 Foundation | Expo/TS setup, architecture, theme, components, navigation, API + auth foundation, Splash, Welcome, Onboarding, Login, Register, OTP, Forgot/Reset password | ✅ Done |
| 2 Authentication | Gym selection (invite code, QR scan, gym/branch, confirm), wiring against the real API | Next |
| 3 Core | Home dashboard, Membership, QR check-in | |
| 4 Fitness | Workout plans/player, exercise library, nutrition, progress | |
| 5 Business | Trainers, appointments, payments, notifications, support | |
| 6 Production | Maestro E2E, performance, security review, accessibility audit, store builds | |

## Known issues / open items after Phase 1

- Fitness photography: welcome/onboarding use vector brand artwork. Pass licensed photos to `BrandArtwork image={…}` when available.
- Terms of Service / Privacy Policy links need real URLs (currently plain text on Register).
- Tabs other than Home/Profile show an honest "In development" panel until their phase.
- After sign-in the app goes straight to tabs; gym selection is inserted in Phase 2.
- Verified on web (Chrome, 390×844) and via iOS/Android bundle export; not yet run on physical devices.
- Crash reporting: `setLogSink()` is ready for Sentry/Crashlytics in Phase 6.
- Maestro flows are not written yet (Phase 6).
