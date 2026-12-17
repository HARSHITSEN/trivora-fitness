import { View } from 'react-native';

import { useTheme } from '@/core/theme';

import { Text } from './Text';

/** A single headline number with a label. Values must come from real data. */
export function StatTile({ value, label, caption }: { value: string; label: string; caption?: string }) {
  const { colors, spacing, radii } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}${caption ? `, ${caption}` : ''}`}
      style={{ flex: 1, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: spacing.xxs }}>
      <Text variant="stat">{value}</Text>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      {caption ? (
        <Text variant="caption" tone="accent" style={{ fontSize: 12 }}>
          {caption}
        </Text>
      ) : null}
    </View>
  );
}
