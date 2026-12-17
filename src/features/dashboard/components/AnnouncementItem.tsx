import { Pin } from 'lucide-react-native';
import { View } from 'react-native';

import { Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { formatDate } from '@/utils/date';

import type { Announcement } from '../types';

export function AnnouncementItem({ item }: { item: Announcement }) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xxs, paddingVertical: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        {item.pinned ? <Pin size={14} color={colors.textAccent} accessibilityLabel="Pinned" /> : null}
        <Text variant="bodyStrong" style={{ flex: 1 }}>
          {item.title}
        </Text>
        <Text variant="caption" tone="muted">
          {formatDate(item.publishedAt, 'short')}
        </Text>
      </View>
      <Text variant="body" tone="muted">
        {item.body}
      </Text>
    </View>
  );
}
