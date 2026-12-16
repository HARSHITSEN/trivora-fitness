import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandArtwork } from '@/components/brand/BrandArtwork';
import { Button, PageIndicator, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { haptics } from '@/services/haptics';
import { usePreferencesStore } from '@/store/preferencesStore';

import { type OnboardingSlide, onboardingSlides } from '../slides';

export function OnboardingScreen() {
  const { colors, spacing, layout } = useTheme();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [index, setIndex] = useState(0);
  const completeOnboarding = usePreferencesStore((s) => s.completeOnboarding);
  const isLast = index === onboardingSlides.length - 1;

  const finish = () => {
    completeOnboarding();
    router.replace('/register');
  };

  const goTo = (next: number) => {
    listRef.current?.scrollToIndex({ index: next, animated: true });
    setIndex(next);
    haptics.selection();
  };

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / width);
    if (next !== index) setIndex(next);
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <View style={[styles.topBar, { paddingHorizontal: layout.screenPadding }]}>
        <Text variant="label" tone="muted">
          {`${String(index + 1).padStart(2, '0')} / ${String(onboardingSlides.length).padStart(2, '0')}`}
        </Text>
        {!isLast ? (
          <Button label="Skip" variant="ghost" size="md" fullWidth={false} onPress={finish} testID="onboarding-skip" />
        ) : (
          <View style={{ height: 48 }} />
        )}
      </View>

      <FlatList
        ref={listRef}
        data={onboardingSlides}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onMomentumEnd}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={{ width }} accessibilityRole="summary">
            <BrandArtwork variant={item.artwork} style={styles.art} />
            <View
              style={{
                paddingHorizontal: layout.screenPadding,
                gap: spacing.md,
                maxWidth: layout.maxContentWidth,
                width: '100%',
                alignSelf: 'center',
              }}>
              <Text variant="display">{item.title}</Text>
              <Text variant="bodyLarge" tone="muted">
                {item.body}
              </Text>
            </View>
          </View>
        )}
      />

      <View
        style={{
          paddingHorizontal: layout.screenPadding,
          paddingBottom: spacing.md,
          paddingTop: spacing.lg,
          gap: spacing.xl,
          maxWidth: layout.maxContentWidth,
          width: '100%',
          alignSelf: 'center',
        }}>
        <PageIndicator count={onboardingSlides.length} index={index} />
        <Button
          label={isLast ? 'Create Account' : 'Continue'}
          trailingIcon={ArrowRight}
          onPress={() => (isLast ? finish() : goTo(index + 1))}
          testID="onboarding-continue"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56 },
  art: { flex: 1, marginBottom: 24 },
});
