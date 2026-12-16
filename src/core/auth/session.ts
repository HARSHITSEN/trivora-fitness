import { z } from 'zod';

import { logger } from '@/core/errors';
import { SecureKeys, secureStorage } from '@/core/storage/secureStorage';

export const sessionSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  /** ISO-8601 instant when the access token expires. */
  accessTokenExpiresAt: z.string(),
});

export type Session = z.infer<typeof sessionSchema>;

/**
 * Holds the current token pair in memory and mirrors it to SecureStore.
 * Only this module reads or writes tokens.
 */
let current: Session | null = null;

export const sessionStore = {
  get(): Session | null {
    return current;
  },

  async load(): Promise<Session | null> {
    try {
      const raw = await secureStorage.get(SecureKeys.session);
      if (!raw) return null;
      const parsed = sessionSchema.safeParse(JSON.parse(raw));
      if (!parsed.success) {
        await secureStorage.remove(SecureKeys.session);
        return null;
      }
      current = parsed.data;
      return current;
    } catch (error) {
      logger.warn('Failed to load stored session', { error: String(error) });
      return null;
    }
  },

  async save(session: Session): Promise<void> {
    current = session;
    await secureStorage.set(SecureKeys.session, JSON.stringify(session));
  },

  async clear(): Promise<void> {
    current = null;
    await secureStorage.remove(SecureKeys.session);
  },
};

/** True when the access token expires within `skewMs` (default 30s). */
export function isAccessTokenExpiring(session: Session, now = Date.now(), skewMs = 30_000): boolean {
  const expiresAt = Date.parse(session.accessTokenExpiresAt);
  if (Number.isNaN(expiresAt)) return true;
  return expiresAt - now <= skewMs;
}
