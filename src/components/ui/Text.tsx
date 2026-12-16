import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { type SemanticColors, type TypographyVariant, useTheme } from '@/core/theme';

export type TextTone = 'default' | 'muted' | 'accent' | 'onPrimary' | 'error' | 'success' | 'warning' | 'inverse';

export type TextProps = RNTextProps & {
  variant?: TypographyVariant;
  tone?: TextTone;
  align?: 'left' | 'center' | 'right';
};

const toneToColor: Record<TextTone, keyof SemanticColors> = {
  default: 'text',
  muted: 'textMuted',
  accent: 'textAccent',
  onPrimary: 'onPrimary',
  error: 'error',
  success: 'success',
  warning: 'warning',
  inverse: 'inverseText',
};

const headingVariants: TypographyVariant[] = ['hero', 'display', 'title', 'heading'];

export function Text({ variant = 'body', tone = 'default', align, style, accessibilityRole, ...rest }: TextProps) {
  const { typography, colors } = useTheme();
  return (
    <RNText
      accessibilityRole={accessibilityRole ?? (headingVariants.includes(variant) ? 'header' : undefined)}
      maxFontSizeMultiplier={1.6}
      style={[typography[variant], { color: colors[toneToColor[tone]], textAlign: align }, style]}
      {...rest}
    />
  );
}
