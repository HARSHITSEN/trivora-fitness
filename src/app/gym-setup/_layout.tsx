import { Stack } from 'expo-router';

export const unstable_settings = { anchor: 'index' };

export default function GymSetupLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="scan" options={{ animation: 'fade_from_bottom', presentation: 'fullScreenModal' }} />
      <Stack.Screen name="search" />
      <Stack.Screen name="[gymId]" />
      <Stack.Screen name="pending" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
