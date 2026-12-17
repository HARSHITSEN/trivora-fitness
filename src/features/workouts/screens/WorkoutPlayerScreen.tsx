import { router } from 'expo-router';
import { ArrowLeft, ArrowRight, Check, Flag, Trophy, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, ScrollView, View } from 'react-native';

import { EmptyState } from '@/components/feedback';
import { FormBanner } from '@/components/forms';
import { Screen } from '@/components/layouts/Screen';
import { Button, ConfirmSheet, IconButton, PressableScale, ProgressBar, StatTile, Text } from '@/components/ui';
import { getErrorMessage } from '@/core/errors/AppError';
import { useAuthStore } from '@/core/auth';
import { useTheme } from '@/core/theme';
import { muscleGroupLabel } from '@/features/exercises/types';
import { haptics } from '@/services/haptics';

import { RestTimer } from '../components/RestTimer';
import { SetRow } from '../components/SetRow';
import * as d from '../draft';
import { useActiveDraft, useWorkoutDraftStore } from '../draftStore';
import { formatClock } from '../format';
import { useCompleteWorkout } from '../hooks';
import type { WorkoutSession } from '../types';
import { useNow } from '@/hooks/useNow';

const leave = () => (router.canGoBack() ? router.back() : router.replace('/workout'));

export function WorkoutPlayerScreen() {
  const { colors, spacing, radii, layout } = useTheme();
  const userId = useAuthStore((s) => s.user?.id);
  const hydrated = useWorkoutDraftStore((s) => s.hydrated);
  const draft = useActiveDraft(userId);
  const update = useWorkoutDraftStore((s) => s.update);
  const discard = useWorkoutDraftStore((s) => s.discard);
  const complete = useCompleteWorkout();
  const [sheet, setSheet] = useState<'close' | 'finish' | null>(null);
  const [finishError, setFinishError] = useState<string | null>(null);
  const [summary, setSummary] = useState<WorkoutSession | null>(null);

  const resting = !!draft?.restEndsAt;
  const now = useNow(resting ? 250 : 1000, !!draft);
  const restRemaining = draft?.restEndsAt ? draft.restEndsAt - now : 0;

  useEffect(() => {
    if (draft?.restEndsAt && draft.restEndsAt <= now) {
      haptics.success();
      AccessibilityInfo.announceForAccessibility('Rest over. Time for your next set.');
      update(d.skipRest);
    }
  }, [draft?.restEndsAt, now, update]);

  if (summary) {
    return (
      <Screen>
        <View style={{ flex: 1, justifyContent: 'center', gap: spacing.xl, paddingVertical: spacing['2xl'] }}>
          <View style={{ alignItems: 'center', gap: spacing.md }}>
            <View style={{ width: 80, height: 80, borderRadius: radii.xl, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <Trophy size={36} color={colors.textAccent} />
            </View>
            <Text variant="display" align="center">
              Workout complete
            </Text>
            <Text variant="body" tone="muted" align="center">
              {summary.title} is saved to your history.
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <StatTile value={`${summary.durationMinutes}`} label="Minutes" />
            <StatTile value={`${summary.completedSets}/${summary.totalSets}`} label="Sets" />
            <StatTile value={summary.volumeKg > 0 ? String(Math.round(summary.volumeKg)) : '—'} label="kg lifted" />
          </View>
          <Button label="Done" onPress={leave} testID="workout-summary-done" />
        </View>
      </Screen>
    );
  }

  if (!hydrated) return <Screen>{null}</Screen>;

  if (!draft) {
    return (
      <Screen>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <EmptyState title="No workout in progress" message="Start a workout from your plan to log sets here." actionLabel="Go to my plan" onAction={() => router.replace('/workout')} />
        </View>
      </Screen>
    );
  }

  const ei = draft.currentExercise;
  const exercise = draft.exercises[ei];
  const done = d.completedCount(draft);
  const total = d.totalSets(draft);
  const isLast = ei === draft.exercises.length - 1;
  const elapsed = (now - Date.parse(draft.startedAt)) / 1000;

  const finish = async () => {
    setSheet(null);
    setFinishError(null);
    try {
      const result = await complete.mutateAsync(d.toSessionInput(draft));
      haptics.success();
      discard();
      setSummary(result);
    } catch (e) {
      haptics.error();
      setFinishError(`${getErrorMessage(e)} Your sets are still saved on this phone. Try again when you’re ready.`);
    }
  };
  const requestFinish = () => {
    if (done === 0) {
      setFinishError('Log at least one set before finishing.');
      return;
    }
    if (done < total) setSheet('finish');
    else void finish();
  };

  return (
    <Screen
      scroll={false}
      padded={false}
      contentStyle={{ flex: 1, minHeight: 0 }}
      footer={
        <View style={{ paddingHorizontal: layout.screenPadding, paddingTop: spacing.sm, paddingBottom: spacing.xs, gap: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' }}>
          {resting ? <RestTimer remainingMs={restRemaining} totalSeconds={draft.restTotalSeconds} onAdd={() => update((x) => d.extendRest(x, 15))} onSkip={() => update(d.skipRest)} /> : null}
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button label="Previous" leadingIcon={ArrowLeft} variant="secondary" onPress={() => update((x) => d.goToExercise(x, ei - 1))} disabled={ei === 0} style={{ flex: 1 }} fullWidth={false} />
            {isLast ? (
              <Button label="Finish" leadingIcon={Flag} onPress={requestFinish} loading={complete.isPending} style={{ flex: 1 }} fullWidth={false} testID="workout-finish" />
            ) : (
              <Button label="Next" trailingIcon={ArrowRight} onPress={() => update((x) => d.goToExercise(x, ei + 1))} style={{ flex: 1 }} fullWidth={false} testID="workout-next" />
            )}
          </View>
        </View>
      }>
      <View style={{ paddingHorizontal: layout.screenPadding, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center', gap: spacing.sm, paddingTop: spacing.xs }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 56 }}>
          <IconButton icon={X} accessibilityLabel="Close workout" onPress={() => setSheet('close')} testID="workout-close" />
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong" numberOfLines={1}>
              {draft.title}
            </Text>
            <Text variant="caption" tone="muted" accessibilityLabel={`Elapsed ${Math.floor(elapsed / 60)} minutes`} style={{ fontVariant: ['tabular-nums'] }}>
              {formatClock(elapsed)} · {done}/{total} sets
            </Text>
          </View>
          <Button label="Finish" variant="ghost" size="md" fullWidth={false} onPress={requestFinish} disabled={complete.isPending} />
        </View>
        <ProgressBar progress={total ? done / total : 0} accessibilityLabel={`${done} of ${total} sets done`} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs, paddingVertical: spacing.xs }} accessibilityLabel="Exercises">
          {draft.exercises.map((e, i) => {
            const sel = i === ei;
            const finished = d.exerciseDone(draft, i);
            return (
              <PressableScale
                key={e.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: sel }}
                accessibilityLabel={`Exercise ${i + 1}, ${e.name}${finished ? ', done' : ''}`}
                onPress={() => update((x) => d.goToExercise(x, i))}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: radii.pill,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: sel ? 1.5 : 1,
                  borderColor: sel ? colors.primary : colors.border,
                  backgroundColor: finished ? colors.primary : sel ? colors.primarySoft : colors.surface,
                }}>
                {finished ? <Check size={18} color={colors.onPrimary} strokeWidth={2.6} /> : <Text variant="caption">{i + 1}</Text>}
              </PressableScale>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: layout.screenPadding, paddingBottom: spacing.xl, gap: spacing.md, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' }}>
        <View style={{ gap: spacing.xxs, marginTop: spacing.sm }}>
          <Text variant="label" tone="muted">
            Exercise {ei + 1} of {draft.exercises.length} · {muscleGroupLabel[exercise.muscleGroup]} · {exercise.equipment}
          </Text>
          <Text variant="title">{exercise.name}</Text>
          {exercise.notes ? (
            <Text variant="body" tone="accent">
              {exercise.notes}
            </Text>
          ) : null}
        </View>
        <FormBanner message={finishError} />
        {exercise.sets.map((planned, si) => {
          const log = draft.log[d.setKey(ei, si)];
          if (!log) return null;
          return (
            <SetRow
              key={si}
              index={si}
              planned={planned}
              log={log}
              onChange={(patch) => update((x) => d.updateSet(x, ei, si, patch))}
              onToggle={() => {
                if (!log.done) haptics.light();
                update((x) => d.toggleSet(x, ei, si, Date.now()));
              }}
            />
          );
        })}
      </ScrollView>

      <ConfirmSheet
        visible={sheet === 'close'}
        title="Leave this workout?"
        message="Your logged sets are saved on this phone, so you can come back and finish later."
        onDismiss={() => setSheet(null)}
        actions={[
          { label: 'Keep training', variant: 'primary', onPress: () => setSheet(null) },
          {
            label: 'Save and exit',
            variant: 'secondary',
            testID: 'workout-save-exit',
            onPress: () => {
              setSheet(null);
              leave();
            },
          },
          {
            label: 'Discard workout',
            variant: 'danger',
            testID: 'workout-discard',
            onPress: () => {
              setSheet(null);
              discard();
              leave();
            },
          },
        ]}
      />
      <ConfirmSheet
        visible={sheet === 'finish'}
        title={`Finish with ${done} of ${total} sets?`}
        message="Sets you didn’t tick won’t be saved."
        onDismiss={() => setSheet(null)}
        actions={[
          { label: 'Finish workout', variant: 'primary', onPress: () => void finish(), testID: 'workout-finish-confirm' },
          { label: 'Keep going', variant: 'ghost', onPress: () => setSheet(null) },
        ]}
      />
    </Screen>
  );
}
