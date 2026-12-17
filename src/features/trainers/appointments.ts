import type { Appointment } from './types';

/** Splits into upcoming (soonest first) and past (latest first). Cancelled ones go to past. */
export function splitAppointments(list: Appointment[], now = Date.now()) {
  const upcoming = list.filter((a) => a.status !== 'cancelled' && a.status !== 'completed' && Date.parse(a.startsAt) >= now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past = list.filter((a) => !upcoming.includes(a)).sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  return { upcoming, past };
}

export const appointmentStatusLabel = { confirmed: 'Confirmed', pending: 'Awaiting trainer', completed: 'Completed', cancelled: 'Cancelled' } as const;
export const appointmentStatusTone = { confirmed: 'success', pending: 'warning', completed: 'neutral', cancelled: 'error' } as const;
