import { Trophy } from 'lucide-react-native';
import { View } from 'react-native';

import { Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

import type { Achievement } from '../types';

export function AchievementChip({ item }: { item: Achievement }) {
  const { colors, spacing, radii } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`Achievement: ${item.title}. ${item.description}`}
      style={{ width: 200, padding: spacing.md, gap: spacing.xs, borderRadius: radii.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
      <Trophy size={20} color={colors.warning} />
      <Text variant="bodyStrong">{item.title}</Text>
      <Text variant="caption" tone="muted" numberOfLines={2}>
        {item.description}
      </Text>
    </View>
  );
}
