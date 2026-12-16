import { type ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import { useTheme } from '@/core/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type PressableScaleProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  /** Scale applied while pressed. Defaults to the motion token. */
  pressedScale?: number;
};

/** Base pressable with a subtle, reduced-motion-aware press animation. */
export function PressableScale({ style, children, pressedScale, onPressIn, onPressOut, ...rest }: PressableScaleProps) {
  const { motion } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const target = reduceMotion ? 1 : (pressedScale ?? motion.pressScale);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      onPressIn={(e) => {
        scale.set(withSpring(target, motion.spring));
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.set(withSpring(1, motion.spring));
        onPressOut?.(e);
      }}
      style={[style, animatedStyle]}
      {...rest}>
      {children}
    </AnimatedPressable>
  );
}
