# Trivora Fitness — Member App

**Train Smarter. Live Stronger.** The member mobile app for Trivora Fitness by Trivora Technologies.
React Native + Expo (SDK 58), TypeScript (strict), Expo Router.

> Status: **Phase 1 — Foundation** complete. See [docs/ROADMAP.md](docs/ROADMAP.md).

## Quick start

```bash
npm install
cp .env.example .env            # point EXPO_PUBLIC_API_URL at the ASP.NET API
npm start                       # then press i / a / w
```

### Running without the backend (development only)

The auth screens can be exercised against an in-memory mock of the auth API:

```bash
npm run start:mock              # EXPO_PUBLIC_USE_MOCK_API=true
```

- Demo account: `demo@trivora.fit` / `Trivora@2026`
- OTP code: `246810`

The mock is compiled out of release builds (`__DEV__` gate) and plugs in at the
transport layer, so the real API client, refresh-token logic and error handling
still run. A dashed "Development mock API" hint is shown on auth screens while it is on.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Expo dev server |
| `npm run start:mock` | Dev server with the mock auth API |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm run lint` | ESLint (expo config + React Compiler rules) |
| `npm test` | Jest + React Native Testing Library |
| `npm run verify` | typecheck + lint + tests |

## Native builds

Some dependencies (Reanimated 4, SecureStore, Haptics, SVG) ship in Expo Go, so
Expo Go works for Phase 1. For production use EAS:

```bash
npx eas-cli@latest build --profile development --platform ios|android
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [API contract (ASP.NET Core)](docs/API_CONTRACT.md)
- [Roadmap & known issues](docs/ROADMAP.md)
