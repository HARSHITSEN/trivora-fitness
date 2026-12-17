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
  /** Replace the profile with a fresh copy returned by the server. */
  setUser: (user: AuthUser) => void;
  /** Re-fetch the profile, e.g. to see whether a join request was approved. */
  refreshUser: () => Promise<AuthUser>;
  signOut: () => Promise<void>;
};

const signedOutListeners = new Set<() => void>();
function notifySignedOut() {
  signedOutListeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // A cleanup failure must never block sign-out.
    }
  });
}

/** Feature stores register here to wipe per-member local data on sign-out. */
export function onSignedOut(fn: () => void) {
  signedOutListeners.add(fn);
  return () => signedOutListeners.delete(fn);
}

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

  setUser: (user) => set({ user }),

  refreshUser: async () => {
    const user = await authApi.me();
    set({ user });
    return user;
  },

  signOut: async () => {
    const session = sessionStore.get();
    if (session) {
      // Best effort: revoke the refresh token server-side.
      authApi.logout(session.refreshToken).catch(() => undefined);
    }
    await sessionStore.clear();
    queryClient.clear();
    notifySignedOut();
    set({ status: 'signedOut', user: null });
  },
}));

onSessionExpired(() => {
  void sessionStore.clear();
  queryClient.clear();
  notifySignedOut();
  useAuthStore.setState({ status: 'signedOut', user: null });
});
