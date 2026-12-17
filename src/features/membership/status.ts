import type { BadgeTone } from '@/components/ui/Badge';
import { daysBetween } from '@/utils/date';

import type { Membership, MembershipStatus } from './types';

export const statusLabel: Record<MembershipStatus, string> = {
  active: 'Active',
  expiringSoon: 'Expiring soon',
  expired: 'Expired',
  frozen: 'Frozen',
  pending: 'Pending',
};

export const statusTone: Record<MembershipStatus, BadgeTone> = {
  active: 'success',
  expiringSoon: 'warning',
  expired: 'error',
  frozen: 'neutral',
  pending: 'neutral',
};

/** Days left and elapsed fraction, computed for display only (server owns status). */
export function membershipProgress(m: Pick<Membership, 'startDate' | 'endDate'>, now = new Date()) {
  const total = Math.max(1, daysBetween(m.startDate, m.endDate));
  const remaining = Math.max(0, daysBetween(now, m.endDate));
  return { remainingDays: remaining, totalDays: total, fractionRemaining: Math.min(1, remaining / total) };
}
