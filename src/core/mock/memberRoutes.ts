/**
 * Dev/preview mock for member-scoped endpoints (dashboard, membership,
 * attendance and, in later phases, fitness and business modules).
 * Data is generated per member when they first join a gym.
 */
import type { TransportRequest, TransportResponse } from '@/core/api/types';

import { businessOf, nextAppointment } from './businessState';
import { todayMockWorkout } from './fitnessData';
import { json, type MockMember, mockId, problem } from './http';

const DAY = 86_400_000;
const today = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};
const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);

export const mockCheckInCode = (branchId: string) => `trivora://checkin?branch=${branchId}`;

type Visit = { id: string; checkedInAt: string; checkedOutAt: string | null; branchName: string };
type Membership = {
  id: string;
  planName: string;
  gymName: string;
  branchName: string;
  status: 'active' | 'expiringSoon' | 'expired' | 'frozen' | 'pending';
  startDate: string;
  endDate: string;
  memberNumber: string;
};
type FreezeRequest = { id: string; startDate: string; days: number; reason: string; status: 'pending'; requestedAt: string };

export type MemberState = {
  membership: Membership;
  history: Membership[];
  visits: Visit[];
  freezeRequests: FreezeRequest[];
  invoices: { id: string; number: string; description: string; amountMinor: number; currency: string; status: 'paid' | 'due'; issuedAt: string; dueDate: string; paidAt: string | null }[];
  extra: Record<string, unknown>;
};

const states = new Map<string, MemberState>();

const plans = [
  { id: 'plan_monthly', name: 'Monthly', durationDays: 30, priceMinor: 250000, currency: 'INR', perks: ['Gym floor access', 'Locker'] },
  { id: 'plan_quarterly', name: 'Quarterly Strength', durationDays: 90, priceMinor: 675000, currency: 'INR', perks: ['Gym floor access', 'Locker', '2 trainer check-ins / month'], isPopular: true },
  { id: 'plan_annual', name: 'Annual Pro', durationDays: 365, priceMinor: 2400000, currency: 'INR', perks: ['Gym floor access', 'Locker', 'Monthly body composition scan', 'Unlimited group classes'] },
];

function statusFor(end: Date): Membership['status'] {
  const left = Math.round((end.getTime() - today().getTime()) / DAY);
  if (left < 0) return 'expired';
  if (left <= 7) return 'expiringSoon';
  return 'active';
}

export function getMemberState(user: MockMember): MemberState | null {
  const gym = user.gyms[0];
  if (!gym) return null;
  let s = states.get(user.id);
  if (s) return s;
  const start = addDays(today(), -64);
  const end = addDays(start, 90);
  const prevStart = addDays(start, -90);
  const hash = [...user.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100000, 7);
  const memberNumber = `TRV-${String(hash).padStart(5, '0')}`;
  const visits: Visit[] = [];
  for (let i = 60; i >= 1; i--) {
    const d = addDays(today(), -i);
    const dow = d.getDay();
    if ([1, 2, 4, 6].includes(dow) && !(i % 11 === 0)) {
      const inAt = new Date(d.getTime() + (6 * 60 + ((i * 7) % 50)) * 60_000);
      visits.push({ id: mockId('vis'), checkedInAt: inAt.toISOString(), checkedOutAt: new Date(inAt.getTime() + 70 * 60_000).toISOString(), branchName: gym.branchName });
    }
  }
  s = {
    membership: {
      id: mockId('mem'),
      planName: 'Quarterly Strength',
      gymName: gym.gymName,
      branchName: gym.branchName,
      status: statusFor(end),
      startDate: isoDate(start),
      endDate: isoDate(end),
      memberNumber,
    },
    history: [
      { id: mockId('mem'), planName: 'Monthly', gymName: gym.gymName, branchName: gym.branchName, status: 'expired', startDate: isoDate(addDays(prevStart, 60)), endDate: isoDate(addDays(start, -1)), memberNumber },
    ],
    visits,
    freezeRequests: [],
    invoices: [
      { id: 'inv_1', number: 'INV-2026-0412', description: 'Quarterly Strength membership', amountMinor: 675000, currency: 'INR', status: 'paid', issuedAt: start.toISOString(), dueDate: isoDate(start), paidAt: start.toISOString() },
      { id: 'inv_0', number: 'INV-2026-0301', description: 'Monthly membership', amountMinor: 250000, currency: 'INR', status: 'paid', issuedAt: addDays(start, -30).toISOString(), dueDate: isoDate(addDays(start, -30)), paidAt: addDays(start, -30).toISOString() },
    ],
    extra: {},
  };
  states.set(user.id, s);
  return s;
}

function weekDays(visits: Visit[]) {
  const t = today();
  const monday = addDays(t, -((t.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i);
    const key = isoDate(d);
    return { date: key, visited: visits.some((v) => isoDate(new Date(v.checkedInAt)) === key) };
  });
}

function streak(visits: Visit[]) {
  // Counts consecutive weeks... simplified to consecutive scheduled visits within 3 days of each other.
  const days = [...new Set(visits.map((v) => isoDate(new Date(v.checkedInAt))))].sort().reverse();
  let count = 0;
  let cursor = today();
  for (const d of days) {
    const gap = Math.round((cursor.getTime() - new Date(d).getTime()) / DAY);
    if (gap > 3) break;
    count++;
    cursor = new Date(d);
  }
  return count;
}

function monthVisits(visits: Visit[], month: string) {
  return visits.filter((v) => v.checkedInAt.slice(0, 7) === month || isoDate(new Date(v.checkedInAt)).slice(0, 7) === month);
}

type Body = Record<string, unknown>;
type Extension = (route: string, req: TransportRequest, body: Body, user: MockMember, state: MemberState) => TransportResponse | null;
const extensions: Extension[] = [];

/** Later phases register their mock endpoints here. */
export function registerMockRoutes(ext: Extension) {
  extensions.push(ext);
}

export function handleMemberRoute(route: string, req: TransportRequest, body: Body, user: MockMember | null): TransportResponse | null {
  if (!route.startsWith('GET /members/me') && !route.startsWith('POST /members/me') && !route.startsWith('PATCH /members/me') && !route.startsWith('PUT /members/me') && !route.startsWith('DELETE /members/me')) {
    return null;
  }
  if (route === 'POST /members/me/gym-memberships') return null;
  if (!user) return problem(401, 'Unauthorized');
  const state = getMemberState(user);
  if (!state) return problem(403, 'Connect to a gym first.', 'gyms.no_membership');
  const query = new URLSearchParams(req.url.split('?')[1] ?? '');

  switch (route) {
    case 'GET /members/me/dashboard': {
      const month = isoDate(today()).slice(0, 7);
      return json(200, {
        membership: state.membership,
        todayWorkout: (() => {
          const w = todayMockWorkout();
          return w ? { id: w.id, title: w.title, category: w.category, exerciseCount: w.exercises.length, estimatedMinutes: w.estimatedMinutes, trainerName: 'Rohan Kapoor' } : null;
        })(),
        activity: { weekDays: weekDays(state.visits), monthlyVisits: monthVisits(state.visits, month).length, streakDays: streak(state.visits), activeCaloriesThisWeek: null },
        upcomingSession: (() => {
          const a = nextAppointment(businessOf(state, user));
          return a ? { id: a.id, trainerName: a.trainerName, title: a.title, startsAt: a.startsAt, location: a.location } : null;
        })(),
        achievements: [
          { id: 'ach_1', title: '25 visits', description: 'You’ve checked in 25 times.', earnedAt: addDays(today(), -6).toISOString() },
          { id: 'ach_2', title: 'Consistency', description: 'Trained 3+ times a week for 4 weeks.', earnedAt: addDays(today(), -12).toISOString() },
        ],
        announcements: [
          { id: 'ann_1', title: 'New squat racks on the floor', body: 'Two new competition racks are live in the strength zone from Monday.', publishedAt: addDays(today(), -1).toISOString(), pinned: true },
          { id: 'ann_2', title: 'Holiday hours', body: 'The gym opens 8 AM – 2 PM on 25 December.', publishedAt: addDays(today(), -3).toISOString() },
        ],
        unreadNotifications: businessOf(state, user).notifications.filter((n) => !n.readAt).length,
      });
    }
    case 'GET /members/me/membership':
      return json(200, {
        current: state.membership,
        history: state.history,
        freezeRequests: state.freezeRequests,
        freezePolicy: { minDays: 7, maxDays: 30, remainingDaysThisYear: 30 - state.freezeRequests.reduce((n, f) => n + f.days, 0) },
      });
    case 'GET /members/me/membership/plans':
      return json(200, plans);
    case 'POST /members/me/membership/renewals': {
      const plan = plans.find((p) => p.id === body.planId);
      if (!plan) return problem(404, 'That plan is no longer available.', 'membership.plan_not_found');
      const existing = state.invoices.find((i) => i.status === 'due');
      if (existing) return problem(409, `You already have an unpaid renewal (${existing.number}).`, 'membership.renewal_pending');
      const inv = { id: mockId('inv'), number: `INV-2026-${String(500 + state.invoices.length)}`, description: `${plan.name} renewal`, amountMinor: plan.priceMinor, currency: plan.currency, status: 'due' as const, issuedAt: new Date().toISOString(), dueDate: state.membership.endDate, paidAt: null };
      state.invoices.unshift(inv);
      return json(201, { invoiceId: inv.id, invoiceNumber: inv.number, amountMinor: inv.amountMinor, currency: inv.currency, status: 'awaitingPayment' });
    }
    case 'POST /members/me/membership/freeze-requests': {
      const days = Number(body.days);
      const startDate = String(body.startDate ?? '');
      if (!Number.isInteger(days) || days < 7 || days > 30) {
        return problem(400, 'Freezes must be between 7 and 30 days.', 'membership.freeze_invalid', { Days: ['Freezes must be between 7 and 30 days.'] });
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || new Date(startDate) < today()) {
        return problem(400, 'Choose a start date from today onwards.', 'membership.freeze_invalid', { StartDate: ['Choose a start date from today onwards.'] });
      }
      if (state.freezeRequests.some((f) => f.status === 'pending')) {
        return problem(409, 'You already have a freeze request waiting for approval.', 'membership.freeze_pending');
      }
      const fr: FreezeRequest = { id: mockId('frz'), startDate, days, reason: String(body.reason ?? ''), status: 'pending', requestedAt: new Date().toISOString() };
      state.freezeRequests.unshift(fr);
      return json(201, fr);
    }
    case 'GET /members/me/attendance/pass': {
      const m = state.membership;
      return json(200, {
        token: `TRVPASS.${user.id}.${Date.now().toString(36)}.${Math.random().toString(36).slice(2, 10)}`,
        expiresAt: new Date(Date.now() + 60_000).toISOString(),
        memberName: `${user.firstName} ${user.lastName}`,
        memberNumber: m.memberNumber,
        gymName: m.gymName,
        branchName: m.branchName,
        membershipValidUntil: m.endDate,
        membershipStatus: m.status,
      });
    }
    case 'GET /members/me/attendance': {
      const month = query.get('month') ?? isoDate(today()).slice(0, 7);
      const [y, mo] = month.split('-').map(Number);
      const last = `${mo === 1 ? y - 1 : y}-${String(mo === 1 ? 12 : mo - 1).padStart(2, '0')}`;
      const visits = monthVisits(state.visits, month).sort((a, b) => b.checkedInAt.localeCompare(a.checkedInAt));
      const weeks = Math.max(1, Math.ceil(new Date().getDate() / 7));
      return json(200, {
        month,
        visits,
        stats: {
          visitsThisMonth: visits.length,
          visitsLastMonth: monthVisits(state.visits, last).length,
          averagePerWeek: Math.round((visits.length / weeks) * 10) / 10,
          currentStreakDays: streak(state.visits),
        },
      });
    }
    case 'POST /members/me/attendance/check-ins': {
      const code = String(body.gymCode ?? '');
      const match = /^trivora:\/\/checkin\?branch=([\w-]+)$/.exec(code);
      if (!match) return problem(400, 'That QR code isn’t a Trivora check-in code.', 'attendance.invalid_code');
      if (match[1] !== user.gyms[0].branchId) return problem(403, 'This code belongs to a different gym or branch.', 'attendance.wrong_branch');
      if (state.membership.status === 'expired') return problem(403, 'Your membership has expired. Renew it to check in.', 'membership.expired');
      if (state.membership.status === 'frozen') return problem(403, 'Your membership is frozen.', 'membership.frozen');
      const todayKey = isoDate(today());
      if (state.visits.some((v) => isoDate(new Date(v.checkedInAt)) === todayKey)) {
        return problem(409, 'You’re already checked in today.', 'attendance.already_checked_in');
      }
      const visit = { id: mockId('vis'), checkedInAt: new Date().toISOString(), checkedOutAt: null, branchName: user.gyms[0].branchName };
      state.visits.push(visit);
      return json(201, { visit, message: `Welcome in, ${user.firstName}. Have a great session.` });
    }
    default:
      for (const ext of extensions) {
        const res = ext(route, req, body, user, state);
        if (res) return res;
      }
      return null;
  }
}
