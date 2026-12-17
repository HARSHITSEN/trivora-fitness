import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { type ErrorBoundaryProps, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useMemo } from 'react';

import { BrandSplash } from '@/components/brand/BrandSplash';
import { ErrorState, OfflineBanner, ToastHost } from '@/components/feedback';
import { AppProviders } from '@/components/layouts/AppProviders';
import { Screen } from '@/components/layouts/Screen';
import { selectNeedsGymSetup, useAuthStore } from '@/core/auth';
import { assertSecureConfig } from '@/core/config/env';
import { logger } from '@/core/errors';
import { usePreferencesStore } from '@/store/preferencesStore';

SplashScreen.preventAutoHideAsync().catch(() => undefined);
SplashScreen.setOptions({ duration: 250, fade: true });

function RootNavigator() {
  const status = useAuthStore((s) => s.status);
  const needsGymSetup = useAuthStore(selectNeedsGymSetup);
  const signedIn = status === 'signedIn';
  const inApp = signedIn && !needsGymSetup;

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade_from_bottom', gestureEnabled: true }}>
      <Stack.Protected guard={inApp} redirectTo={signedIn ? 'gym-setup' : '(onboarding)'}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="membership" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="check-in-scan" options={{ presentation: 'fullScreenModal', animation: 'fade_from_bottom' }} />
        <Stack.Screen name="workouts" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="workout-player" options={{ presentation: 'fullScreenModal', animation: 'fade_from_bottom', gestureEnabled: false }} />
        <Stack.Screen name="exercises" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="nutrition" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="measurements" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="trainers" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="appointments" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="payments" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="notifications" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="support" options={{ animation: 'slide_from_right' }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && needsGymSetup} redirectTo={signedIn ? '(tabs)' : '(onboarding)'}>
        <Stack.Screen name="gym-setup" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn} redirectTo="(tabs)">
        <Stack.Screen name="(onboarding)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const prefsHydrated = usePreferencesStore((s) => s.hasHydrated);
  const authStatus = useAuthStore((s) => s.status);

  const configError = useMemo(() => {
    try {
      assertSecureConfig();
      return null;
    } catch (error) {
      logger.error('Invalid app configuration', { message: String(error) });
      return error;
    }
  }, []);

  useEffect(() => {
    if (!configError) void useAuthStore.getState().bootstrap();
  }, [configError]);

  const ready = Boolean(fontsLoaded || fontError) && prefsHydrated && (authStatus !== 'bootstrapping' || Boolean(configError));

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return null; // Native splash remains visible.

  return (
    <AppProviders>
      {configError ? (
        <Screen>
          <ErrorState title="Configuration required" error={configError} />
        </Screen>
      ) : (
        <RootNavigator />
      )}
      <OfflineBanner />
      <ToastHost />
      <BrandSplash ready={ready} />
    </AppProviders>
  );
}

/** Last-resort boundary: never leave members on a blank screen. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    logger.error('Unhandled render error', { message: error.message });
  }, [error]);
  return (
    <AppProviders>
      <Screen>
        <ErrorState error={error} onRetry={retry} />
      </Screen>
    </AppProviders>
  );
}
