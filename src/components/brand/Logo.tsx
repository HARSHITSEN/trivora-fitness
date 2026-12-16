import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { fontFamily, useTheme } from '@/core/theme';
import { Text } from '@/components/ui/Text';

/**
 * Trivora mark: an italicised "T" built from two forward-leaning bars,
 * suggesting momentum and a barbell silhouette.
 */
export function LogoMark({ size = 40, color }: { size?: number; color?: string }) {
  const { colors } = useTheme();
  const fill = color ?? colors.primary;
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path d="M9 8h34l-3.2 9H5.8z" fill={fill} />
      <Path d="M20.4 20.5h10.4L25 40h-10.4z" fill={fill} />
      <Path d="M33.6 20.5H40l-1.9 6.2h-6.3z" fill={fill} opacity={0.45} />
    </Svg>
  );
}

export function Logo({ size = 'md', showTagline = false }: { size?: 'md' | 'lg'; showTagline?: boolean }) {
  const { spacing } = useTheme();
  const mark = size === 'lg' ? 64 : 36;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Trivora Fitness"
      style={{ alignItems: size === 'lg' ? 'center' : 'flex-start', gap: spacing.sm }}>
      <View style={{ flexDirection: size === 'lg' ? 'column' : 'row', alignItems: 'center', gap: spacing.xs }}>
        <LogoMark size={mark} />
        <View style={{ alignItems: size === 'lg' ? 'center' : 'flex-start' }}>
          <Text variant={size === 'lg' ? 'display' : 'subheading'} style={{ letterSpacing: size === 'lg' ? 6 : 3, fontFamily: fontFamily.extrabold }}>
            TRIVORA
          </Text>
          <Text variant="label" tone="accent" style={{ letterSpacing: size === 'lg' ? 7.5 : 4.2, marginTop: size === 'lg' ? 2 : -2 }}>
            FITNESS
          </Text>
        </View>
      </View>
      {showTagline ? (
        <Text variant="caption" tone="muted" style={{ marginTop: spacing.xs }}>
          Train Smarter. Live Stronger.
        </Text>
      ) : null}
    </View>
  );
}
