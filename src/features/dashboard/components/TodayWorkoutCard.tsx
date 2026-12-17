import { router } from 'expo-router';
import { ArrowRight, Clock, Dumbbell, UserRound } from 'lucide-react-native';
import { View } from 'react-native';

import { Badge, Button, Card, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

import type { TodayWorkout } from '../types';

export function TodayWorkoutCard({ workout, actionLabel = 'Start Workout' }: { workout: TodayWorkout; actionLabel?: string }) {
  const { colors, spacing } = useTheme();
  const meta = [
    { icon: Dumbbell, text: `${workout.exerciseCount} exercises` },
    { icon: Clock, text: `~${workout.estimatedMinutes} min` },
    ...(workout.trainerName ? [{ icon: UserRound, text: workout.trainerName }] : []),
  ];
  return (
    <Card style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text variant="label" tone="muted">
          Today’s workout
        </Text>
        <Badge label={workout.category} tone="primary" />
      </View>
      <Text variant="heading">{workout.title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
        {meta.map(({ icon: Icon, text }) => (
          <View key={text} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs + 2 }}>
            <Icon size={16} color={colors.textMuted} />
            <Text variant="caption" tone="muted">
              {text}
            </Text>
          </View>
        ))}
      </View>
      <Button
        label={actionLabel}
        trailingIcon={ArrowRight}
        size="md"
        onPress={() => router.push({ pathname: '/workouts/[workoutId]', params: { workoutId: workout.id } })}
        testID="home-start-workout"
      />
    </Card>
  );
}
