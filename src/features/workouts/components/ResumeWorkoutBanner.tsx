import { router } from 'expo-router';
import { Play } from 'lucide-react-native';
import { View } from 'react-native';

import { Card, ProgressBar, Text } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/core/theme';

import { completedCount, type WorkoutDraft, totalSets } from '../draft';

/** Shown wherever a member can see their plan while a workout is still in progress. */
export function ResumeWorkoutBanner({ draft }: { draft: WorkoutDraft }) {
  const { spacing } = useTheme();
  const done = completedCount(draft);
  const total = totalSets(draft);
  return (
    <Card tone="outline" style={{ gap: spacing.sm }}>
      <View style={{ gap: 2 }}>
        <Text variant="label" tone="accent">
          Workout in progress
        </Text>
        <Text variant="heading">{draft.title}</Text>
        <Text variant="caption" tone="muted">
          {done} of {total} sets logged. Your progress is saved on this phone.
        </Text>
      </View>
      <ProgressBar progress={total ? done / total : 0} accessibilityLabel={`${done} of ${total} sets logged`} />
      <Button label="Resume Workout" leadingIcon={Play} size="md" onPress={() => router.push('/workout-player')} testID="resume-workout" />
    </Card>
  );
}
