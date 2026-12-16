# Design system

All values live in `src/core/theme/tokens.ts`; components read them through `useTheme()`.
No screen or component hardcodes a colour.

- **Colour**: semantic tokens (`background, surface, card, elevated, primary, onPrimary, text, textMuted, textAccent, border, success, warning, error` + soft tints). Dark is the default brand theme; Light and System are available in Profile → Appearance.
  - Light theme uses dark text on the lime primary (`onPrimary = #172017`) because white on `#78B936` fails WCAG contrast. Accent text in light mode uses a deeper lime (`#5E9628`).
- **Type**: Plus Jakarta Sans. `hero 34 · display 30 · title 26 · heading 20 · subheading 18 · bodyLarge 16 · body 15 · caption 13 · label 12 (uppercase, tracked)`. Font scaling is allowed up to 1.6×.
- **Spacing**: 4, 8, 12, 16, 20, 24, 32, 40, 48 (`xxs…4xl`). Screen gutter 24.
- **Radii**: 6 / 10 / 14 / 20 / 28 / pill. Inputs and buttons use 14; cards 20.
- **Elevation**: dark theme relies on surface steps; light theme uses one soft shadow.
- **Motion**: 140/220/360ms, one spring config, 0.97 press scale. All animation respects reduced motion.
- **Touch targets**: ≥ 48pt.

## Components (Phase 1)

`Text, Button, IconButton, PressableScale, TextField, OtpInput, Card, Badge, Avatar, ProgressBar, ProgressRing, Skeleton, Divider, SegmentedControl, PageIndicator`,
forms (`FormTextField, Checkbox, PasswordRequirements, FormBanner`),
feedback (`StateView, EmptyState, ErrorState, ComingSoonPanel, Toast`),
layouts (`Screen, AuthLayout, TabScreen`), navigation (`TabBar`), brand (`Logo, LogoMark, BrandArtwork, BrandSplash`).

Bottom sheets, modals, charts, timers and domain cards (membership, workout, exercise, notification) are scheduled with the features that use them.
