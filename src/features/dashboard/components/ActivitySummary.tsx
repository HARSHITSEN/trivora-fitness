import { View } from 'react-native';

import { Card, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

import type { Dashboard } from '../types';

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function ActivitySummary({ activity }: { activity: Dashboard['activity'] }) {
  const { colors, spacing, radii } = useTheme();
  const todayKey = new Date().toISOString().slice(0, 10);
  const visitedThisWeek = activity.weekDays.filter((d) => d.visited).length;

  return (
    <Card style={{ gap: spacing.lg }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <View style={{ gap: 2 }}>
          <Text variant="label" tone="muted">
            This week
          </Text>
          <Text variant="heading">
            {visitedThisWeek} {visitedThisWeek === 1 ? 'session' : 'sessions'}
          </Text>
        </View>
      </View>
      <View
        style={{ flexDirection: 'row', justifyContent: 'space-between' }}
        accessible
        accessibilityLabel={`Visited on ${activity.weekDays.filter((d) => d.visited).length} of 7 days this week`}>
        {activity.weekDays.map((d, i) => {
          const isToday = d.date === todayKey;
          return (
            <View key={d.date} style={{ alignItems: 'center', gap: spacing.xs }}>
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: radii.pill,
                  backgroundColor: d.visited ? colors.primary : colors.elevated,
                  borderWidth: isToday && !d.visited ? 1.5 : 0,
                  borderColor: colors.primary,
                }}
              />
              <Text variant="caption" tone={isToday ? 'default' : 'muted'}>
                {LETTERS[i]}
              </Text>
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Metric value={String(activity.monthlyVisits)} label="Visits this month" />
        <Metric value={`${activity.streakDays}`} label="Visit streak" />
        {activity.activeCaloriesThisWeek !== null ? (
          <Metric value={activity.activeCaloriesThisWeek.toLocaleString()} label="Active kcal" />
        ) : null}
      </View>
    </Card>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1 }} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text variant="stat">{value}</Text>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
    </View>
  );
}
