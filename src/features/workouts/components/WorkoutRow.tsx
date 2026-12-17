import { ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';

import { PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { formatDate } from '@/utils/date';

import { weekdayLong } from '../format';
import type { WorkoutSummary } from '../types';

export function WorkoutRow({ workout, onPress, isToday }: { workout: WorkoutSummary; onPress: () => void; isToday?: boolean }) {
  const { colors, spacing, radii } = useTheme();
  const day = workout.dayOfWeek !== null ? weekdayLong[workout.dayOfWeek] : 'Any day';
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${workout.title}, ${day}${isToday ? ', today' : ''}, ${workout.exerciseCount} exercises, about ${workout.estimatedMinutes} minutes`}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
      <View style={{ width: 44, height: 44, borderRadius: radii.sm, backgroundColor: isToday ? colors.primary : colors.elevated, alignItems: 'center', justifyContent: 'center' }}>
        <Text variant="caption" tone={isToday ? 'onPrimary' : 'muted'}>
          {day.slice(0, 3)}
        </Text>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {workout.title}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {workout.exerciseCount} exercises · ~{workout.estimatedMinutes} min
          {workout.lastCompletedAt ? ` · last ${formatDate(workout.lastCompletedAt, 'short')}` : ''}
        </Text>
      </View>
      <ChevronRight size={18} color={colors.textMuted} />
    </PressableScale>
  );
}
