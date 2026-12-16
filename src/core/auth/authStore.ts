import { create } from 'zustand';

import { onSessionExpired } from '@/core/api/client';
import { queryClient } from '@/core/api/queryClient';
import { isAppError, logger } from '@/core/errors';

import { authApi } from './authApi';
import { sessionStore } from './session';
import type { AuthResult, AuthUser } from './types';

export type AuthStatus = 'bootstrapping' | 'signedOut' | 'signedIn';

type AuthState = {
  status: AuthStatus;
  user: AuthUser | null;
  bootstrap: () => Promise<void>;
  completeSignIn: (result: AuthResult) => Promise<void>;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()((set, get) => ({
  status: 'bootstrapping',
  user: null,

  bootstrap: async () => {
    const session = await sessionStore.load();
    if (!session) {
      set({ status: 'signedOut', user: null });
      return;
    }
    // Optimistically restore the session; profile is refreshed in background.
    set({ status: 'signedIn' });
    try {
      const user = await authApi.me();
      set({ user });
    } catch (error) {
      if (isAppError(error) && error.kind === 'unauthorized') {
        await get().signOut();
        return;
      }
      logger.warn('Could not refresh profile during bootstrap', { kind: isAppError(error) ? error.kind : 'unknown' });
    }
  },

  completeSignIn: async ({ session, user }) => {
    await sessionStore.save(session);
    set({ status: 'signedIn', user });
  },

  signOut: async () => {
    const session = sessionStore.get();
    if (session) {
      // Best effort: revoke the refresh token server-side.
      authApi.logout(session.refreshToken).catch(() => undefined);
    }
    await sessionStore.clear();
    queryClient.clear();
    set({ status: 'signedOut', user: null });
  },
}));

onSessionExpired(() => {
  void sessionStore.clear();
  queryClient.clear();
  useAuthStore.setState({ status: 'signedOut', user: null });
});
