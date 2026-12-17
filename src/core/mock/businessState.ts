/** Dev/preview mock data for Phase 5 (trainers, appointments, notifications, support). */
import type { MockMember } from './http';
import { mockId } from './http';
import type { MemberState } from './memberRoutes';

const DAY = 86_400_000;
const HOUR = 3_600_000;
const midnight = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export const mockTrainers = [
  {
    id: 'tr_rohan',
    name: 'Rohan Kapoor',
    headline: 'Strength & powerlifting coach',
    specialties: ['Strength', 'Powerlifting', 'Technique'],
    experienceYears: 8,
    bio: 'Rohan coaches the barbell lifts and builds programmes around steady, measurable progress. He’s a certified strength and conditioning specialist.',
    avatarUrl: null,
    sessionMinutes: 45,
    sessionPriceMinor: null,
    currency: 'INR',
  },
  {
    id: 'tr_ananya',
    name: 'Ananya Iyer',
    headline: 'Mobility & recovery',
    specialties: ['Mobility', 'Yoga', 'Injury prevention'],
    experienceYears: 6,
    bio: 'Ananya helps members move better and train pain-free with mobility work, breathing and yoga-based recovery sessions.',
    avatarUrl: null,
    sessionMinutes: 60,
    sessionPriceMinor: 80000,
    currency: 'INR',
  },
  {
    id: 'tr_kabir',
    name: 'Kabir Shah',
    headline: 'Conditioning & fat loss',
    specialties: ['Conditioning', 'HIIT', 'Fat loss'],
    experienceYears: 5,
    bio: 'Kabir runs high-energy conditioning sessions and helps members build habits that last beyond the gym.',
    avatarUrl: null,
    sessionMinutes: 45,
    sessionPriceMinor: 60000,
    currency: 'INR',
  },
];

export type MockAppointment = {
  id: string;
  trainerId: string;
  trainerName: string;
  title: string;
  startsAt: string;
  durationMinutes: number;
  location: string;
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
  note: string | null;
};
export type MockNotification = { id: string; type: string; title: string; body: string; createdAt: string; readAt: string | null; link: string | null };
export type MockTicket = { id: string; number: string; category: string; subject: string; message: string; status: 'open' | 'inProgress' | 'resolved'; createdAt: string; lastReply: { from: string; body: string; at: string } | null };
export type Business = { appointments: MockAppointment[]; notifications: MockNotification[]; tickets: MockTicket[] };

export function businessOf(state: MemberState, user: MockMember): Business {
  const existing = state.extra.business as Business | undefined;
  if (existing) return existing;
  const today = midnight();
  const branch = user.gyms[0]?.branchName ?? 'Main floor';
  const b: Business = {
    appointments: [
      { id: 'apt_next', trainerId: 'tr_rohan', trainerName: 'Rohan Kapoor', title: 'Deadlift form check', startsAt: new Date(today.getTime() + DAY + 7 * HOUR).toISOString(), durationMinutes: 45, location: `${branch} · Platform 2`, status: 'confirmed', note: 'Bring lifting shoes.' },
      { id: 'apt_past', trainerId: 'tr_ananya', trainerName: 'Ananya Iyer', title: 'Hip mobility session', startsAt: new Date(today.getTime() - 9 * DAY + 18 * HOUR).toISOString(), durationMinutes: 60, location: `${branch} · Studio`, status: 'completed', note: null },
    ],
    notifications: [
      { id: 'ntf_1', type: 'appointment', title: 'Session confirmed', body: 'Rohan Kapoor confirmed your deadlift form check for tomorrow at 7:00 AM.', createdAt: new Date(Date.now() - 3 * HOUR).toISOString(), readAt: null, link: '/appointments' },
      { id: 'ntf_2', type: 'workout', title: 'New week in your plan', body: 'Week 6 of Strength Foundations is ready. Today: Push & Core.', createdAt: new Date(Date.now() - 9 * HOUR).toISOString(), readAt: null, link: '/workout' },
      { id: 'ntf_3', type: 'payment', title: 'Payment received', body: 'We received your payment for INV-2026-0412. Thank you!', createdAt: new Date(Date.now() - 64 * DAY).toISOString(), readAt: new Date(Date.now() - 63 * DAY).toISOString(), link: '/payments/inv_1' },
      { id: 'ntf_4', type: 'announcement', title: 'Holiday hours', body: 'The gym opens 8 AM – 2 PM on 25 December.', createdAt: new Date(Date.now() - 3 * DAY).toISOString(), readAt: new Date(Date.now() - 2 * DAY).toISOString(), link: null },
    ],
    tickets: [
      { id: 'tkt_1', number: 'SUP-1042', category: 'app', subject: 'Check-in QR not scanning', message: 'The scanner at the door didn’t read my pass this morning.', status: 'resolved', createdAt: new Date(Date.now() - 20 * DAY).toISOString(), lastReply: { from: 'Front desk', body: 'We’ve recalibrated the scanner. Let us know if it happens again.', at: new Date(Date.now() - 19 * DAY).toISOString() } },
    ],
  };
  state.extra.business = b;
  return b;
}

export function nextAppointment(b: Business) {
  const now = Date.now();
  return b.appointments.filter((a) => a.status === 'confirmed' && Date.parse(a.startsAt) > now).sort((x, y) => x.startsAt.localeCompare(y.startsAt))[0] ?? null;
}

export function notify(b: Business, n: Omit<MockNotification, 'id' | 'createdAt' | 'readAt'>) {
  b.notifications.unshift({ ...n, id: mockId('ntf'), createdAt: new Date().toISOString(), readAt: null });
}
