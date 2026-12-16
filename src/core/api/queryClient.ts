import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';
import { AppState, type AppStateStatus, Platform } from 'react-native';

import { isAppError } from '@/core/errors';

/** Pause queries while offline and resume (refetch) when connectivity returns. */
onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) => {
    setOnline(state.isConnected !== false);
  }),
);

/** Refetch stale data when the app returns to the foreground. */
function onAppStateChange(status: AppStateStatus) {
  if (Platform.OS !== 'web') focusManager.setFocused(status === 'active');
}
AppState.addEventListener('change', onAppStateChange);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 10 * 60_000,
      networkMode: 'offlineFirst',
      retry: (failureCount, error) => {
        if (isAppError(error) && !error.isRetryable) return false;
        return failureCount < 2;
      },
    },
    mutations: {
      networkMode: 'online',
      retry: false,
    },
  },
});
