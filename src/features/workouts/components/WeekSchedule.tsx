import { View } from 'react-native';

import { Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

import { weekdayIndex, weekdayLong, weekdayShort } from '../format';
import type { WorkoutSummary } from '../types';

/** Monday-first strip showing which days have a planned workout. */
export function WeekSchedule({ workouts }: { workouts: WorkoutSummary[] }) {
  const { colors, spacing, radii } = useTheme();
  const today = weekdayIndex();
  return (
    <View style={{ flexDirection: 'row', gap: spacing.xxs }}>
      {weekdayShort.map((d, i) => {
        const w = workouts.find((x) => x.dayOfWeek === i);
        const isToday = i === today;
        return (
          <View
            key={d}
            accessible
            accessibilityLabel={`${weekdayLong[i]}${isToday ? ', today' : ''}: ${w ? w.title : 'rest day'}`}
            style={{
              flex: 1,
              alignItems: 'center',
              gap: spacing.xxs,
              paddingVertical: spacing.sm,
              borderRadius: radii.sm,
              borderWidth: isToday ? 1.5 : 1,
              borderColor: isToday ? colors.primary : colors.border,
              backgroundColor: w ? colors.primarySoft : colors.surface,
            }}>
            <Text variant="caption" tone={isToday ? 'accent' : 'muted'} style={{ fontSize: 12 }}>
              {d}
            </Text>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: w ? colors.textAccent : colors.border }} />
          </View>
        );
      })}
    </View>
  );
}
