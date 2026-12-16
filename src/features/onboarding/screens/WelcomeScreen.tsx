import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandArtwork } from '@/components/brand/BrandArtwork';
import { Logo } from '@/components/brand/Logo';
import { Button, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { usePreferencesStore } from '@/store/preferencesStore';

export function WelcomeScreen() {
  const { colors, spacing, layout } = useTheme();
  const reduceMotion = useReducedMotion();
  const hasCompletedOnboarding = usePreferencesStore((s) => s.hasCompletedOnboarding);
  const enter = (delay: number) => (reduceMotion ? undefined : FadeInDown.delay(delay).duration(420));

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <BrandArtwork variant="signature" style={styles.art} />
      <SafeAreaView style={styles.flex} edges={['top', 'bottom']}>
        <View style={{ paddingHorizontal: layout.screenPadding, paddingTop: spacing.md }}>
          <Logo />
        </View>
        <View style={styles.flex} />
        <View
          style={{
            paddingHorizontal: layout.screenPadding,
            paddingBottom: spacing.md,
            gap: spacing.md,
            width: '100%',
            maxWidth: layout.maxContentWidth,
            alignSelf: 'center',
          }}>
          <Animated.View entering={enter(80)}>
            <Text variant="label" tone="accent">
              Train Smarter. Live Stronger.
            </Text>
          </Animated.View>
          <Animated.View entering={enter(160)}>
            <Text variant="hero">
              Build a stronger version of yourself.
            </Text>
          </Animated.View>
          <Animated.View entering={enter(240)}>
            <Text variant="bodyLarge" tone="muted">
              Your workouts, memberships and fitness progress, all in one place.
            </Text>
          </Animated.View>
          <Animated.View entering={enter(320)} style={{ gap: spacing.sm, marginTop: spacing.md }}>
            <Button
              label="Get Started"
              trailingIcon={ArrowRight}
              onPress={() => router.push(hasCompletedOnboarding ? '/register' : '/onboarding')}
              testID="welcome-get-started"
            />
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', minHeight: 48, gap: spacing.xxs }}>
              <Text variant="body" tone="muted">
                Already have an account?
              </Text>
              <Text
                variant="bodyStrong"
                tone="accent"
                accessibilityRole="link"
                onPress={() => router.push('/login')}
                suppressHighlighting
                testID="welcome-sign-in">
                Sign In
              </Text>
            </View>
          </Animated.View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  art: { ...StyleSheet.absoluteFill, bottom: '38%' },
});
