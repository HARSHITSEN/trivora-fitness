import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useTheme } from '@/core/theme';

import { Logo } from './Logo';

/**
 * In-app continuation of the native splash: the mark settles in, then the
 * overlay fades to reveal the first screen. Total ~0.9s, skipped instantly
 * when the system prefers reduced motion.
 */
export function BrandSplash({ ready }: { ready: boolean }) {
  const { colors, motion } = useTheme();
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const logo = useSharedValue(0);
  const overlay = useSharedValue(1);

  useEffect(() => {
    if (!ready || reduceMotion) return;
    logo.set(withTiming(1, { duration: 480, easing: Easing.out(Easing.cubic) }));
    overlay.set(
      withDelay(
        motion.duration.splash - 300,
        withTiming(0, { duration: 300 }, (finished) => {
          if (finished) scheduleOnRN(setVisible, false);
        }),
      ),
    );
  }, [ready, reduceMotion, logo, overlay, motion.duration.splash]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logo.get(),
    transform: [{ scale: 0.92 + logo.get() * 0.08 }, { translateY: (1 - logo.get()) * 8 }],
  }));
  const overlayStyle = useAnimatedStyle(() => ({ opacity: overlay.get() }));

  if (!visible || reduceMotion) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: colors.background }, overlayStyle]}
      accessibilityLabel="Trivora Fitness is loading">
      <Animated.View style={logoStyle}>
        <Logo size="lg" showTagline />
      </Animated.View>
      <View />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ center: { alignItems: 'center', justifyContent: 'center' } });
