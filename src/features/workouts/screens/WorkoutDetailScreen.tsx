import { router, useLocalSearchParams } from 'expo-router';
import { ChevronRight, Clock, Dumbbell, Play, UserRound } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ErrorState } from '@/components/feedback';
import { DetailLayout } from '@/components/layouts/DetailLayout';
import { Badge, Button, Card, ConfirmSheet, Divider, PressableScale, SectionHeader, Skeleton, Text } from '@/components/ui';
import { useAuthStore } from '@/core/auth';
import { useTheme } from '@/core/theme';
import { ExerciseThumb } from '@/features/exercises/components/ExerciseThumb';
import { haptics } from '@/services/haptics';
import { formatDate } from '@/utils/date';

import { useActiveDraft, useWorkoutDraftStore } from '../draftStore';
import { summariseSets } from '../format';
import { useWorkout } from '../hooks';
import type { WorkoutDetail } from '../types';

export function WorkoutDetailScreen() {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const { colors, spacing, radii } = useTheme();
  const userId = useAuthStore((s) => s.user?.id);
  const workout = useWorkout(workoutId ?? '');
  const draft = useActiveDraft(userId);
  const startDraft = useWorkoutDraftStore((s) => s.start);
  const [confirmReplace, setConfirmReplace] = useState(false);

  const resumingThis = draft?.workoutId === workoutId;
  const begin = (w: WorkoutDetail) => {
    if (!userId) return;
    haptics.light();
    startDraft(w, userId);
    router.push('/workout-player');
  };
  const onStart = () => {
    if (!workout.data) return;
    if (resumingThis) router.push('/workout-player');
    else if (draft) setConfirmReplace(true);
    else begin(workout.data);
  };

  const w = workout.data;
  return (
    <DetailLayout
      title={w?.title ?? 'Workout'}
      eyebrow={w?.category ?? 'Workout'}
      fallbackHref="/workout"
      footer={
        w ? (
          <Button
            label={resumingThis ? 'Resume Workout' : 'Start Workout'}
            leadingIcon={Play}
            onPress={onStart}
            disabled={w.exercises.length === 0}
            testID="workout-start"
          />
        ) : undefined
      }>
      {workout.isPending ? (
        <View style={{ gap: spacing.lg }}>
          <Skeleton height={120} radius={radii.lg} />
          <Skeleton height={300} radius={radii.lg} />
        </View>
      ) : workout.isError ? (
        <ErrorState error={workout.error} onRetry={() => workout.refetch()} />
      ) : (
        <>
          <Card style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
              {[
                { icon: Dumbbell, text: `${workout.data.exercises.length} exercises` },
                { icon: Clock, text: `~${workout.data.estimatedMinutes} min` },
                ...(workout.data.trainerName ? [{ icon: UserRound, text: workout.data.trainerName }] : []),
              ].map(({ icon: Icon, text }) => (
                <View key={text} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs + 2 }}>
                  <Icon size={16} color={colors.textMuted} />
                  <Text variant="caption" tone="muted">
                    {text}
                  </Text>
                </View>
              ))}
            </View>
            {workout.data.description ? <Text variant="body">{workout.data.description}</Text> : null}
            {workout.data.lastCompletedAt ? (
              <View style={{ flexDirection: 'row' }}>
                <Badge label={`Last done ${formatDate(workout.data.lastCompletedAt, 'short')}`} tone="success" />
              </View>
            ) : null}
          </Card>

          <View>
            <SectionHeader title="Exercises" />
            <Card padding="md">
              {workout.data.exercises.map((e, i) => (
                <View key={e.id}>
                  {i > 0 ? <Divider /> : null}
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel={`${i + 1}. ${e.name}, ${summariseSets(e.sets)}. Opens form guide.`}
                    onPress={() => router.push({ pathname: '/exercises/[exerciseId]', params: { exerciseId: e.exerciseId } })}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
                    <ExerciseThumb muscleGroup={e.muscleGroup} size={44} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text variant="bodyStrong" numberOfLines={1}>
                        {e.name}
                      </Text>
                      <Text variant="caption" tone="muted">
                        {summariseSets(e.sets)} · {e.sets[0]?.restSeconds ?? 0}s rest
                      </Text>
                      {e.notes ? (
                        <Text variant="caption" tone="accent">
                          {e.notes}
                        </Text>
                      ) : null}
                    </View>
                    <ChevronRight size={18} color={colors.textMuted} />
                  </PressableScale>
                </View>
              ))}
            </Card>
          </View>
        </>
      )}

      <ConfirmSheet
        visible={confirmReplace}
        title="Another workout is in progress"
        message={draft ? `You haven’t finished ${draft.title}. Starting this one discards those logged sets.` : undefined}
        onDismiss={() => setConfirmReplace(false)}
        actions={[
          {
            label: `Resume ${draft?.title ?? 'workout'}`,
            variant: 'primary',
            onPress: () => {
              setConfirmReplace(false);
              router.push('/workout-player');
            },
          },
          {
            label: 'Discard and start this one',
            variant: 'danger',
            onPress: () => {
              setConfirmReplace(false);
              if (w) begin(w);
            },
          },
          { label: 'Cancel', variant: 'ghost', onPress: () => setConfirmReplace(false) },
        ]}
      />
    </DetailLayout>
  );
}
