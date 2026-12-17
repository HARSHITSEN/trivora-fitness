import type { AuthUser } from './types';

/**
 * A signed-in member with no gym must connect one before using the app.
 * When the profile is unknown (e.g. offline at launch) we don't block them.
 */
export function selectNeedsGymSetup(state: { user: AuthUser | null }): boolean {
  return state.user !== null && state.user.gyms.length === 0;
}
