# Accessibility (Phase 6)

## How it was checked

- **Automated audit**: axe-core (WCAG 2.0/2.1 A and AA rules) on the web build for Welcome, gym setup, Home, Workout, Check-in, Progress, Profile and a trainer profile. Findings fixed: radio controls now expose `aria-checked` (segmented controls, chips, date and time pickers); the bar chart no longer nests focusable bars inside an image role.
- **Manual review** of every screen from screenshots in dark mode, and key screens in light mode.

## What every screen follows

- Touch targets at least 44 × 44 pt (`touchTarget` token); steppers use 40 pt-wide buttons with full 44 pt height plus hit slop.
- Every icon-only control has an `accessibilityLabel` (`IconButton` requires one).
- Charts have a text summary and a list or table of the same values below them; nothing is conveyed by colour alone (status badges carry words, chart marks have labels).
- Text colours come from tokens chosen for 4.5:1 contrast on their surfaces (`textAccent` is a darker lime in light mode).
- Live regions announce rest-timer completion, offline state and toasts.
- Reduced-motion setting disables entrance animations and progress transitions.
- Dynamic type: text uses scalable font sizes; layouts wrap instead of truncating where content matters.

## Known gaps

- Not yet tested with VoiceOver and TalkBack on physical devices. Do this before store submission; the Maestro flows use the same labels.
- Horizontal chip/date scrollers on web are not keyboard-scrollable (react-native-web limitation); native is unaffected.
