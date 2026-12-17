# Building and releasing

## Builds

| Profile (`eas.json`) | Use | API |
| --- | --- | --- |
| `development` | Dev client for engineers | Demo data |
| `preview` | Internal APK for demos and QA (also built by GitHub Actions on every push to `main`) | Demo data, labelled in the app |
| `production` | Play Store / App Store | `EXPO_PUBLIC_API_URL` (HTTPS required) |

```bash
npm run verify                       # type check, lint, unit and contract tests
eas build --profile preview --platform android
eas build --profile production --platform all   # needs EXPO_PUBLIC_API_URL set in EAS env
eas submit --profile production
```

## End-to-end tests

Maestro flows live in `.maestro/flows` (sign in and join, workout player with save-and-resume, renewal and payment, trainer booking, progress and nutrition). Run them against a preview build on an emulator or device:

```bash
npm run e2e
```

They were written against the app's `testID`s but have not been executed yet, because this environment has no Android emulator.

## Performance notes

- React Compiler is on, so components are memoised automatically.
- Server state is cached by TanStack Query (60 s stale time, offline-first reads); screens show cached data instantly and refresh in the background. An offline banner explains when data may be stale.
- Lists are short and server-limited (sessions ≤ 50, notifications and invoices per member). If a gym's exercise library grows past ~100 items, switch the library to `FlatList`/`FlashList`.
- Mock code is excluded from production bundles, keeping the release bundle smaller.

## Before the first store release

- Point `EXPO_PUBLIC_API_URL` at the production API and run the Maestro flows against staging.
- Add a Sentry DSN (see `docs/SECURITY.md`), privacy policy and terms URLs, and store listing assets.
- Test with VoiceOver and TalkBack.
