import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { ChartLine, Dumbbell, House, type LucideProps, ScanQrCode, UserRound } from 'lucide-react-native';
import { type ComponentType, useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/core/theme';
import { haptics } from '@/services/haptics';

export const TAB_BAR_HEIGHT = 68;
const TAB_BAR_GAP = 12;

type TabConfig = { label: string; icon: ComponentType<LucideProps>; emphasis?: boolean };

export const tabConfig: Record<string, TabConfig> = {
  index: { label: 'Home', icon: House },
  workout: { label: 'Workout', icon: Dumbbell },
  'check-in': { label: 'Check-in', icon: ScanQrCode, emphasis: true },
  progress: { label: 'Progress', icon: ChartLine },
  profile: { label: 'Profile', icon: UserRound },
};

/** Bottom padding a tab screen needs so content clears the floating bar. */
export function useTabBarInset() {
  const insets = useSafeAreaInsets();
  return TAB_BAR_HEIGHT + Math.max(insets.bottom, TAB_BAR_GAP) + TAB_BAR_GAP * 2;
}

function TabItem({
  config,
  focused,
  onPress,
  onLongPress,
  index,
  count,
}: {
  config: TabConfig;
  focused: boolean;
  onPress: () => void;
  onLongPress: () => void;
  index: number;
  count: number;
}) {
  const { colors, radii, motion } = useTheme();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    progress.set(reduceMotion ? (focused ? 1 : 0) : withSpring(focused ? 1 : 0, motion.spring));
  }, [focused, reduceMotion, progress, motion.spring]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -progress.get() * 1.5 }, { scale: 1 + progress.get() * 0.06 }],
  }));
  const pillStyle = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ scaleX: 0.6 + progress.get() * 0.4 }],
  }));

  const Icon = config.icon;
  const tint = focused ? colors.textAccent : colors.textMuted;

  return (
    <PressableScale
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={`${config.label}, tab ${index + 1} of ${count}`}
      onPress={onPress}
      onLongPress={onLongPress}
      pressedScale={0.92}
      style={styles.item}>
      {config.emphasis ? (
        <View
          style={[
            styles.emphasis,
            { borderRadius: radii.pill, backgroundColor: focused ? colors.primary : colors.primarySoft },
          ]}>
          <Icon size={22} color={focused ? colors.onPrimary : colors.textAccent} strokeWidth={2.2} />
        </View>
      ) : (
        <Animated.View style={[styles.iconWrap, iconStyle]}>
          <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: radii.pill, backgroundColor: colors.primarySoft }, pillStyle]} />
          <Icon size={22} color={tint} strokeWidth={focused ? 2.3 : 2} />
        </Animated.View>
      )}
      <Text variant="caption" style={{ fontSize: 11, lineHeight: 14, color: focused ? colors.text : colors.textMuted }} numberOfLines={1}>
        {config.label}
      </Text>
    </PressableScale>
  );
}

/** Floating, safe-area aware five-tab bar with an emphasised Check-in action. */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { colors, radii, elevation, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View pointerEvents="box-none" style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, TAB_BAR_GAP) }]}>
      <View
        accessibilityRole="tablist"
        style={[
          styles.bar,
          {
            height: TAB_BAR_HEIGHT,
            borderRadius: radii.xl,
            backgroundColor: colors.tabBar,
            borderColor: colors.border,
          },
          isDark ? elevation.high : elevation.low,
        ]}>
        {state.routes.map((route, index) => {
          const config = tabConfig[route.name];
          if (!config) return null;
          const focused = state.index === index;
          return (
            <TabItem
              key={route.key}
              config={config}
              focused={focused}
              index={index}
              count={state.routes.length}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) {
                  haptics.selection();
                  navigateToTab(route.key);
                }
              }}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 16 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    maxWidth: 520,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 6,
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(12px)' } : null),
  } as object,
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, height: '100%' },
  iconWrap: { width: 48, height: 30, alignItems: 'center', justifyContent: 'center' },
  emphasis: { width: 44, height: 30, alignItems: 'center', justifyContent: 'center' },
});
