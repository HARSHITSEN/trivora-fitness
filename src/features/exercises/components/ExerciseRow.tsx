import { ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';

import { PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

import { muscleGroupLabel, type ExerciseSummary } from '../types';
import { ExerciseThumb } from './ExerciseThumb';

const levelLabel = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' } as const;

export function ExerciseRow({ exercise, onPress }: { exercise: ExerciseSummary; onPress: () => void }) {
  const { colors, spacing } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${exercise.name}, ${muscleGroupLabel[exercise.muscleGroup]}, ${exercise.equipment}`}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
      <ExerciseThumb muscleGroup={exercise.muscleGroup} uri={exercise.thumbnailUrl} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {exercise.name}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {muscleGroupLabel[exercise.muscleGroup]} · {exercise.equipment} · {levelLabel[exercise.level]}
        </Text>
      </View>
      <ChevronRight size={18} color={colors.textMuted} />
    </PressableScale>
  );
}
