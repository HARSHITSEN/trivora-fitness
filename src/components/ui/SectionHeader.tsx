import { View } from 'react-native';

import { useTheme } from '@/core/theme';

import { Text } from './Text';

export function SectionHeader({ title, actionLabel, onAction }: { title: string; actionLabel?: string; onAction?: () => void }) {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm, minHeight: 32 }}>
      <Text variant="subheading" accessibilityRole="header">
        {title}
      </Text>
      {actionLabel && onAction ? (
        <Text variant="caption" tone="accent" accessibilityRole="link" onPress={onAction} style={{ paddingVertical: spacing.xs, paddingLeft: spacing.md }}>
          {actionLabel}
        </Text>
      ) : null}
    </View>
  );
}
