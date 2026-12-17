import { CircleCheck } from 'lucide-react-native';
import { View } from 'react-native';

import { Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { formatDateTime } from '@/utils/date';

import { formatVolume } from '../format';
import type { WorkoutSession } from '../types';

export function SessionRow({ session }: { session: WorkoutSession }) {
  const { colors, spacing } = useTheme();
  const meta = [`${session.durationMinutes} min`, `${session.completedSets}/${session.totalSets} sets`, ...(session.volumeKg > 0 ? [formatVolume(session.volumeKg)] : [])];
  return (
    <View accessible accessibilityLabel={`${session.title}, ${formatDateTime(session.completedAt)}, ${meta.join(', ')}`} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
      <CircleCheck size={22} color={session.completedSets >= session.totalSets ? colors.success : colors.textMuted} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {session.title}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {formatDateTime(session.completedAt)} · {meta.join(' · ')}
        </Text>
      </View>
    </View>
  );
}
