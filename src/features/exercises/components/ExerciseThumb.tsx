import { Image } from 'expo-image';
import { Activity, BicepsFlexed, Dumbbell, Footprints, HeartPulse, type LucideProps, PersonStanding, Shield, Target } from 'lucide-react-native';
import { type ComponentType } from 'react';
import { View } from 'react-native';

import { useTheme } from '@/core/theme';

import type { MuscleGroup } from '../types';

const icons: Record<MuscleGroup, ComponentType<LucideProps>> = {
  chest: Shield,
  back: Activity,
  legs: Footprints,
  shoulders: Target,
  arms: BicepsFlexed,
  core: PersonStanding,
  fullBody: Dumbbell,
  cardio: HeartPulse,
};

/** The gym's demo image when it has one, otherwise an icon tile for the muscle group. */
export function ExerciseThumb({ muscleGroup, uri, size = 56 }: { muscleGroup: MuscleGroup; uri?: string | null; size?: number }) {
  const { colors, radii } = useTheme();
  const Icon = icons[muscleGroup];
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ width: size, height: size, borderRadius: radii.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {uri ? <Image source={{ uri }} style={{ width: size, height: size }} contentFit="cover" transition={150} /> : <Icon size={size * 0.42} color={colors.textAccent} strokeWidth={2} />}
    </View>
  );
}
