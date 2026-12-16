import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { PreferenceKeys, preferencesStorage } from '@/core/storage/preferencesStorage';

export type ThemePreference = 'system' | 'light' | 'dark';

type PreferencesState = {
  themePreference: ThemePreference;
  hasCompletedOnboarding: boolean;
  hasHydrated: boolean;
  setThemePreference: (preference: ThemePreference) => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
};

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      themePreference: 'dark',
      hasCompletedOnboarding: false,
      hasHydrated: false,
      setThemePreference: (themePreference) => set({ themePreference }),
      completeOnboarding: () => set({ hasCompletedOnboarding: true }),
      resetOnboarding: () => set({ hasCompletedOnboarding: false }),
    }),
    {
      name: PreferenceKeys.app,
      storage: preferencesStorage,
      partialize: ({ themePreference, hasCompletedOnboarding }) => ({
        themePreference,
        hasCompletedOnboarding,
      }),
      onRehydrateStorage: () => () => {
        usePreferencesStore.setState({ hasHydrated: true });
      },
    },
  ),
);
