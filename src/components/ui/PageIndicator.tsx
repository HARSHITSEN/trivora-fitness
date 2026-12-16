import { View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { useTheme } from '@/core/theme';

function Dot({ active }: { active: boolean }) {
  const { colors, radii } = useTheme();
  const style = useAnimatedStyle(() => ({
    width: withTiming(active ? 24 : 8, { duration: 220 }),
    backgroundColor: active ? colors.primary : colors.borderStrong,
  }));
  return <Animated.View style={[{ height: 8, borderRadius: radii.pill }, style]} />;
}

export function PageIndicator({ count, index }: { count: number; index: number }) {
  const { spacing } = useTheme();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${index + 1} of ${count}`}
      style={{ flexDirection: 'row', gap: spacing.xs, alignItems: 'center' }}>
      {Array.from({ length: count }).map((_, i) => (
        <Dot key={i} active={i === index} />
      ))}
    </View>
  );
}
