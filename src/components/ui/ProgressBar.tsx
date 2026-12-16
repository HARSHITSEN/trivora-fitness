import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { useTheme } from '@/core/theme';

export type ProgressBarProps = { progress: number; height?: number; accessibilityLabel?: string };

const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function ProgressBar({ progress, height = 6, accessibilityLabel }: ProgressBarProps) {
  const { colors, radii, motion } = useTheme();
  const reduceMotion = useReducedMotion();
  const value = useSharedValue(0);

  useEffect(() => {
    value.set(reduceMotion ? clamp(progress) : withTiming(clamp(progress), { duration: motion.duration.slow }));
  }, [progress, reduceMotion, motion.duration.slow, value]);

  const fill = useAnimatedStyle(() => ({ width: `${value.get() * 100}%` }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamp(progress) * 100) }}
      style={{ height, borderRadius: radii.pill, backgroundColor: colors.elevated, overflow: 'hidden' }}>
      <Animated.View style={[{ height, borderRadius: radii.pill, backgroundColor: colors.primary }, fill]} />
    </View>
  );
}
