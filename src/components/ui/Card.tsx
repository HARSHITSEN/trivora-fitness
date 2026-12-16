import { type PropsWithChildren } from 'react';
import { type StyleProp, View, type ViewStyle } from 'react-native';

import { type SpacingToken, useTheme } from '@/core/theme';

import { PressableScale } from './PressableScale';

export type CardProps = PropsWithChildren<{
  /** `flat` blends into the page; `raised` uses the next surface step. */
  tone?: 'flat' | 'raised' | 'outline';
  padding?: SpacingToken;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}>;

export function Card({ tone = 'raised', padding = 'lg', onPress, accessibilityLabel, style, children }: CardProps) {
  const { colors, radii, spacing, isDark, elevation } = useTheme();
  const base: ViewStyle = {
    borderRadius: radii.lg,
    padding: spacing[padding],
    backgroundColor: tone === 'flat' ? colors.surface : tone === 'outline' ? 'transparent' : colors.card,
    borderWidth: tone === 'outline' || (tone === 'raised' && !isDark) ? 1 : 0,
    borderColor: colors.border,
    ...(tone === 'raised' && !isDark ? elevation.low : null),
  };

  if (onPress) {
    return (
      <PressableScale onPress={onPress} accessibilityLabel={accessibilityLabel} style={[base, style]} pressedScale={0.985}>
        {children}
      </PressableScale>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}
