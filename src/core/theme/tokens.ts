/**
 * Trivora Fitness design tokens.
 *
 * Raw palette values live ONLY in this file. Components consume semantic
 * tokens through `useTheme()` and must never hardcode colours.
 */

export const palette = {
  // Dark brand palette
  ink950: '#0B0D0C',
  ink900: '#121713',
  ink850: '#181F19',
  ink800: '#202920',
  ink700: '#29342B',
  sage400: '#9AA69A',
  chalk50: '#F6F8F3',

  // Accent
  lime300: '#B7F36B',
  lime400: '#91D84D',
  lime600: '#78B936',
  lime700: '#5E9628',

  // Light brand palette
  mist50: '#F7F9F5',
  white: '#FFFFFF',
  mist200: '#E4EAE1',
  moss500: '#718071',
  moss950: '#172017',
  mist100: '#EEF2EB',

  // Status
  green400: '#4ADE80',
  green600: '#16A34A',
  yellow400: '#FACC15',
  amber600: '#B7791F',
  red400: '#F87171',
  red600: '#DC2626',

  black: '#000000',
  chalkTrack: 'rgba(246, 248, 243, 0.12)',
  limeHairline: 'rgba(183, 243, 107, 0.14)',
  transparent: 'transparent',
} as const;

export type ColorScheme = 'light' | 'dark';

export type SemanticColors = {
  background: string;
  surface: string;
  card: string;
  elevated: string;
  primary: string;
  primaryPressed: string;
  /** Foreground colour drawn on top of `primary`. */
  onPrimary: string;
  secondary: string;
  /** Low-emphasis tint of primary used for selected states and chips. */
  primarySoft: string;
  text: string;
  textMuted: string;
  /** Text colour for links/accent text, tuned for contrast on background. */
  textAccent: string;
  border: string;
  borderStrong: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  error: string;
  errorSoft: string;
  overlay: string;
  skeleton: string;
  skeletonHighlight: string;
  tabBar: string;
  inverseSurface: string;
  inverseText: string;
};

const dark: SemanticColors = {
  background: palette.ink950,
  surface: palette.ink900,
  card: palette.ink850,
  elevated: palette.ink800,
  primary: palette.lime300,
  primaryPressed: palette.lime400,
  onPrimary: palette.ink950,
  secondary: palette.lime400,
  primarySoft: 'rgba(183, 243, 107, 0.12)',
  text: palette.chalk50,
  textMuted: palette.sage400,
  textAccent: palette.lime300,
  border: palette.ink700,
  borderStrong: '#3A473C',
  success: palette.green400,
  successSoft: 'rgba(74, 222, 128, 0.12)',
  warning: palette.yellow400,
  warningSoft: 'rgba(250, 204, 21, 0.12)',
  error: palette.red400,
  errorSoft: 'rgba(248, 113, 113, 0.12)',
  overlay: 'rgba(5, 7, 6, 0.72)',
  skeleton: palette.ink800,
  skeletonHighlight: '#2A352B',
  tabBar: 'rgba(24, 31, 25, 0.96)',
  inverseSurface: palette.chalk50,
  inverseText: palette.ink950,
};

const light: SemanticColors = {
  background: palette.mist50,
  surface: palette.white,
  card: palette.white,
  elevated: palette.mist100,
  primary: palette.lime600,
  primaryPressed: palette.lime700,
  onPrimary: palette.moss950,
  secondary: palette.lime400,
  primarySoft: 'rgba(120, 185, 54, 0.12)',
  text: palette.moss950,
  textMuted: palette.moss500,
  // Lime 600 on white is below 4.5:1 for small text; use a deeper tone.
  textAccent: palette.lime700,
  border: palette.mist200,
  borderStrong: '#CBD5C6',
  success: palette.green600,
  successSoft: 'rgba(22, 163, 74, 0.10)',
  warning: palette.amber600,
  warningSoft: 'rgba(183, 121, 31, 0.10)',
  error: palette.red600,
  errorSoft: 'rgba(220, 38, 38, 0.08)',
  overlay: 'rgba(23, 32, 23, 0.48)',
  skeleton: palette.mist100,
  skeletonHighlight: palette.mist50,
  tabBar: 'rgba(255, 255, 255, 0.97)',
  inverseSurface: palette.moss950,
  inverseText: palette.chalk50,
};

export const colors: Record<ColorScheme, SemanticColors> = { dark, light };

/** 8-point spacing scale (with 4 and 12 half-steps). */
export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
} as const;

export type SpacingToken = keyof typeof spacing;

/**
 * Radii are intentionally restrained: most surfaces use `md`; only pills and
 * avatars are fully rounded, to avoid the "rounded cards everywhere" look.
 */
export const radii = {
  none: 0,
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const fontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export type FontWeightToken = keyof typeof fontFamily;

type TypeStyle = {
  fontSize: number;
  lineHeight: number;
  fontFamily: string;
  letterSpacing?: number;
  textTransform?: 'uppercase' | 'none';
};

/** Typography hierarchy from the Trivora design brief. */
export const typography = {
  hero: { fontSize: 34, lineHeight: 40, fontFamily: fontFamily.extrabold, letterSpacing: -0.8 },
  display: { fontSize: 30, lineHeight: 36, fontFamily: fontFamily.extrabold, letterSpacing: -0.6 },
  title: { fontSize: 26, lineHeight: 32, fontFamily: fontFamily.bold, letterSpacing: -0.4 },
  heading: { fontSize: 20, lineHeight: 26, fontFamily: fontFamily.bold, letterSpacing: -0.2 },
  subheading: { fontSize: 18, lineHeight: 24, fontFamily: fontFamily.semibold },
  bodyLarge: { fontSize: 16, lineHeight: 24, fontFamily: fontFamily.regular },
  body: { fontSize: 15, lineHeight: 22, fontFamily: fontFamily.regular },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontFamily: fontFamily.semibold },
  caption: { fontSize: 13, lineHeight: 18, fontFamily: fontFamily.medium },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: fontFamily.bold,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  button: { fontSize: 16, lineHeight: 20, fontFamily: fontFamily.bold, letterSpacing: 0.1 },
  stat: { fontSize: 28, lineHeight: 32, fontFamily: fontFamily.extrabold, letterSpacing: -0.6 },
} as const satisfies Record<string, TypeStyle>;

export type TypographyVariant = keyof typeof typography;

/** Minimal, purposeful elevation. Dark theme relies on surface steps, not shadows. */
export const elevation = {
  none: {},
  low: {
    shadowColor: palette.black,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  high: {
    shadowColor: palette.black,
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
} as const;

export const motion = {
  duration: { fast: 140, base: 220, slow: 360, splash: 900 },
  spring: { damping: 18, stiffness: 220, mass: 0.9 },
  pressScale: 0.97,
} as const;

/** Minimum touch target (Apple HIG 44pt / Material 48dp). */
export const touchTarget = 48;

export const layout = {
  screenPadding: spacing.xl,
  maxContentWidth: 560,
  tabBarHeight: 64,
} as const;
