import { splitAppointments } from '@/features/trainers/appointments';
import type { Appointment } from '@/features/trainers/types';
import { isSafeCheckoutUrl } from '@/features/payments/status';
import { ticketSchema } from '@/features/support/schemas';

import { safeNotificationHref } from '../links';

describe('notification links', () => {
  it('allows known in-app routes only', () => {
    expect(safeNotificationHref('/appointments')).toBe('/appointments');
    expect(safeNotificationHref('/payments/inv_1')).toBe('/payments/inv_1');
    expect(safeNotificationHref('/workouts/wo_push')).toBe('/workouts/wo_push');
  });
  it('rejects external, relative and unknown links', () => {
    for (const bad of ['https://evil.example', '//evil.example', 'payments', '/payments/../auth', '/login', '/admin', null, '/payments x']) {
      expect(safeNotificationHref(bad)).toBeNull();
    }
  });
});

describe('payments', () => {
  it('only opens https checkout pages', () => {
    expect(isSafeCheckoutUrl('https://pay.example.com/c/123')).toBe(true);
    expect(isSafeCheckoutUrl('http://pay.example.com')).toBe(false);
    expect(isSafeCheckoutUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeCheckoutUrl(null)).toBe(false);
  });
});

describe('appointments', () => {
  const a = (id: string, startsAt: string, status: Appointment['status']): Appointment => ({ id, trainerId: 't', trainerName: 'T', title: id, startsAt, durationMinutes: 45, location: '', status, note: null, cancellable: true });
  it('splits upcoming and past', () => {
    const now = Date.parse('2026-12-17T10:00:00Z');
    const { upcoming, past } = splitAppointments(
      [a('later', '2026-12-20T07:00:00Z', 'confirmed'), a('soon', '2026-12-18T07:00:00Z', 'confirmed'), a('old', '2026-12-01T07:00:00Z', 'completed'), a('cx', '2026-12-19T07:00:00Z', 'cancelled')],
      now,
    );
    expect(upcoming.map((x) => x.id)).toEqual(['soon', 'later']);
    expect(past.map((x) => x.id)).toEqual(['cx', 'old']);
  });
});

describe('support ticket form', () => {
  it('requires a subject and enough detail', () => {
    expect(ticketSchema.safeParse({ category: 'billing', subject: 'Double charge', message: 'I was charged twice on 12 Dec.' }).success).toBe(true);
    expect(ticketSchema.safeParse({ category: 'billing', subject: 'Hi', message: 'short' }).success).toBe(false);
  });
});
