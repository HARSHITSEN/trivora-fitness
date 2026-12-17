import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { ErrorState } from '@/components/feedback';
import { DetailLayout } from '@/components/layouts/DetailLayout';
import { Badge, Card, SectionHeader, Skeleton, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

import { ExerciseThumb } from '../components/ExerciseThumb';
import { useExercise } from '../hooks';
import { muscleGroupLabel } from '../types';

export function ExerciseDetailScreen() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const { colors, spacing, radii } = useTheme();
  const exercise = useExercise(exerciseId ?? '');

  return (
    <DetailLayout title={exercise.data?.name ?? 'Exercise'} eyebrow={exercise.data ? muscleGroupLabel[exercise.data.muscleGroup] : 'Exercise'} fallbackHref="/exercises">
      {exercise.isPending ? (
        <View style={{ gap: spacing.lg }}>
          <Skeleton height={120} radius={radii.lg} />
          <Skeleton height={200} radius={radii.lg} />
        </View>
      ) : exercise.isError ? (
        <ErrorState error={exercise.error} onRetry={() => exercise.refetch()} />
      ) : (
        <>
          <Card style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
            <ExerciseThumb muscleGroup={exercise.data.muscleGroup} uri={exercise.data.thumbnailUrl} size={72} />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <Text variant="bodyStrong">{exercise.data.equipment}</Text>
              <Text variant="caption" tone="muted">
                {exercise.data.primaryMuscles.join(' · ')}
              </Text>
              <View style={{ flexDirection: 'row' }}>
                <Badge label={exercise.data.level} tone="primary" />
              </View>
            </View>
          </Card>
          <View>
            <SectionHeader title="How to do it" />
            <Card style={{ gap: spacing.md }}>
              {exercise.data.instructions.map((step, i) => (
                <View key={step} style={{ flexDirection: 'row', gap: spacing.sm }}>
                  <View style={{ width: 24, height: 24, borderRadius: radii.pill, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                    <Text variant="caption" tone="accent">
                      {i + 1}
                    </Text>
                  </View>
                  <Text variant="body" style={{ flex: 1 }}>
                    {step}
                  </Text>
                </View>
              ))}
            </Card>
          </View>
          {exercise.data.tips.length > 0 ? (
            <View>
              <SectionHeader title="Coaching tips" />
              <Card tone="outline" style={{ gap: spacing.xs }}>
                {exercise.data.tips.map((t) => (
                  <Text key={t} variant="body" tone="muted">
                    • {t}
                  </Text>
                ))}
              </Card>
            </View>
          ) : null}
        </>
      )}
    </DetailLayout>
  );
}
