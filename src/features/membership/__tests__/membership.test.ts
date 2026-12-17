import { addDays, daysBetween, toIsoDate } from '@/utils/date';

import { freezeSchema } from '../schemas';
import { membershipProgress } from '../status';

describe('membershipProgress', () => {
  const now = new Date(2026, 11, 17);
  it('computes remaining days and fraction', () => {
    const p = membershipProgress({ startDate: '2026-10-14', endDate: '2027-01-12' }, now);
    expect(p.remainingDays).toBe(26);
    expect(p.totalDays).toBe(90);
    expect(p.fractionRemaining).toBeCloseTo(26 / 90);
  });
  it('never goes negative for expired plans', () => {
    expect(membershipProgress({ startDate: '2026-01-01', endDate: '2026-02-01' }, now).remainingDays).toBe(0);
  });
});

describe('date utils', () => {
  it('counts calendar days', () => {
    expect(daysBetween('2026-12-17', '2026-12-24')).toBe(7);
    expect(toIsoDate(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01');
  });
});

describe('freezeSchema', () => {
  it('validates duration and reason', () => {
    expect(freezeSchema.safeParse({ startDate: '2026-12-20', days: 7, reason: 'Travel' }).success).toBe(true);
    expect(freezeSchema.safeParse({ startDate: '2026-12-20', days: 3, reason: 'Travel' }).success).toBe(false);
    expect(freezeSchema.safeParse({ startDate: '2026-12-20', days: 7, reason: '' }).success).toBe(false);
  });
});
