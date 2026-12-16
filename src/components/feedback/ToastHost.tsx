import { CircleAlert, CircleCheck, Info, X } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/core/theme';
import { Text } from '@/components/ui/Text';
import { haptics } from '@/services/haptics';

import { useToastStore } from './toastStore';

const AUTO_DISMISS_MS = 4000;

export function ToastHost() {
  const { colors, spacing, radii, elevation } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const current = useToastStore((s) => s.current);
  const dismiss = useToastStore((s) => s.dismiss);

  useEffect(() => {
    if (!current) return;
    if (current.tone === 'error') haptics.error();
    else if (current.tone === 'success') haptics.success();
    const t = setTimeout(dismiss, AUTO_DISMISS_MS);
    return () => clearTimeout(t);
  }, [current, dismiss]);

  if (!current) return null;

  const Icon = current.tone === 'success' ? CircleCheck : current.tone === 'error' ? CircleAlert : Info;
  const accent = current.tone === 'success' ? colors.success : current.tone === 'error' ? colors.error : colors.textAccent;

  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { paddingTop: insets.top + spacing.xs }]}>
      <Animated.View
        key={current.id}
        entering={reduceMotion ? undefined : FadeInUp.duration(220)}
        exiting={reduceMotion ? undefined : FadeOutUp.duration(160)}
        accessibilityLiveRegion="assertive"
        accessibilityRole="alert"
        style={[
          styles.toast,
          {
            marginHorizontal: spacing.md,
            padding: spacing.md,
            gap: spacing.sm,
            borderRadius: radii.md,
            backgroundColor: colors.elevated,
            borderColor: colors.border,
          },
          elevation.high,
        ]}>
        <Icon size={20} color={accent} strokeWidth={2.2} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong">{current.title}</Text>
          {current.message ? (
            <Text variant="caption" tone="muted">
              {current.message}
            </Text>
          ) : null}
        </View>
        <Pressable onPress={dismiss} accessibilityRole="button" accessibilityLabel="Dismiss notification" hitSlop={12}>
          <X size={18} color={colors.textMuted} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: { flexDirection: 'row', alignItems: 'flex-start', borderWidth: 1, alignSelf: 'center', width: '100%', maxWidth: 520 },
});
