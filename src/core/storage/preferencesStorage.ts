import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

/**
 * Non-sensitive preferences (theme, onboarding progress). Never put tokens or
 * personal data here: AsyncStorage is not encrypted.
 */
export const preferencesStorage = createJSONStorage(() => AsyncStorage);

export const PreferenceKeys = {
  app: 'trivora.preferences.v1',
} as const;
