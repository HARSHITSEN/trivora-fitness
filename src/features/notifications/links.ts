import type { Href } from 'expo-router';

const allowed = ['/membership', '/payments', '/appointments', '/workout', '/workouts/', '/progress', '/nutrition', '/check-in', '/support', '/trainers'];

/** Returns a safe in-app route for a notification link, or null. Never follows external URLs. */
export function safeNotificationHref(link: string | null): Href | null {
  if (!link || !link.startsWith('/') || link.startsWith('//') || link.includes('..') || /[\s\\]/.test(link)) return null;
  const path = link.split('?')[0];
  return allowed.some((p) => path === p || path.startsWith(p.endsWith('/') ? p : `${p}/`)) ? (link as Href) : null;
}
