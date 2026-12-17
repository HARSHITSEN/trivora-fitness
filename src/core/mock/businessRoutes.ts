/** Dev/preview mock for Phase 5: trainers, appointments, payments, notifications and support. */
import type { TransportResponse } from '@/core/api/types';

import { businessOf, mockTrainers, notify } from './businessState';
import { json, type MockMember, mockId, problem } from './http';
import { type MemberState, registerMockRoutes } from './memberRoutes';

const HOUR = 3_600_000;
const SLOT_HOURS = [7, 8, 9, 17, 18, 19];
const CANCEL_NOTICE_HOURS = 12;

const withCancellable = <T extends { startsAt: string; status: string }>(a: T) => ({
  ...a,
  cancellable: (a.status === 'confirmed' || a.status === 'pending') && Date.parse(a.startsAt) - Date.now() > CANCEL_NOTICE_HOURS * HOUR,
});

function slotsFor(trainerId: string, date: string, state: MemberState, user: MockMember) {
  const b = businessOf(state, user);
  const [y, m, d] = date.split('-').map(Number);
  return SLOT_HOURS.map((h, i) => {
    const start = new Date(y, m - 1, d, h);
    // Deterministic "already booked by others" pattern so the grid looks realistic.
    const takenByOthers = (d + i + trainerId.length) % 4 === 0;
    const takenByMe = b.appointments.some((a) => a.trainerId === trainerId && a.status !== 'cancelled' && Date.parse(a.startsAt) === start.getTime());
    return { startsAt: start.toISOString(), available: start.getTime() > Date.now() + HOUR && !takenByOthers && !takenByMe };
  });
}

function invoiceDetail(inv: MemberState['invoices'][number], state: MemberState) {
  const tax = Math.round(inv.amountMinor - inv.amountMinor / 1.18);
  return {
    ...inv,
    gymName: state.membership.gymName,
    branchName: state.membership.branchName,
    lines: [{ description: inv.description, amountMinor: inv.amountMinor - tax }],
    taxMinor: tax,
    paymentMethod: inv.status === 'paid' ? 'UPI' : null,
    taxId: '29ABCDE1234F1Z5',
  };
}

export function handleTrainerRoute(route: string, query: URLSearchParams, state: MemberState, user: MockMember): TransportResponse | null {
  if (route === 'GET /trainers') return json(200, mockTrainers);
  const detail = /^GET \/trainers\/([^/]+)$/.exec(route);
  if (detail) {
    const t = mockTrainers.find((x) => x.id === decodeURIComponent(detail[1]));
    return t ? json(200, t) : problem(404, 'That trainer isn’t available at your gym.', 'trainers.not_found');
  }
  const avail = /^GET \/trainers\/([^/]+)\/availability$/.exec(route);
  if (avail) {
    const id = decodeURIComponent(avail[1]);
    const date = query.get('date') ?? '';
    if (!mockTrainers.some((x) => x.id === id)) return problem(404, 'That trainer isn’t available at your gym.', 'trainers.not_found');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return problem(400, 'Choose a date.', 'trainers.invalid_date');
    return json(200, slotsFor(id, date, state, user));
  }
  return null;
}

registerMockRoutes((route, req, body, user, state) => {
  const b = businessOf(state, user);
  const path = route.split(' ')[1];

  switch (route) {
    case 'GET /members/me/appointments':
      return json(200, b.appointments.map(withCancellable));
    case 'POST /members/me/appointments': {
      const trainer = mockTrainers.find((t) => t.id === body.trainerId);
      if (!trainer) return problem(404, 'That trainer isn’t available at your gym.', 'trainers.not_found');
      const startsAt = String(body.startsAt ?? '');
      const date = new Date(startsAt);
      if (Number.isNaN(date.getTime())) return problem(400, 'Choose a time.', 'appointments.invalid');
      const local = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const slot = slotsFor(trainer.id, local, state, user).find((s) => s.startsAt === date.toISOString());
      if (!slot || !slot.available) return problem(409, 'That time was just taken. Pick another slot.', 'appointments.slot_taken');
      const apt = {
        id: mockId('apt'),
        trainerId: trainer.id,
        trainerName: trainer.name,
        title: `Session with ${trainer.name.split(' ')[0]}`,
        startsAt: date.toISOString(),
        durationMinutes: trainer.sessionMinutes,
        location: `${user.gyms[0].branchName} · Coaching zone`,
        status: 'confirmed' as const,
        note: String(body.note ?? '').trim() || null,
      };
      b.appointments.push(apt);
      notify(b, { type: 'appointment', title: 'Session booked', body: `You’re booked with ${trainer.name} on ${date.toDateString()}.`, link: '/appointments' });
      return json(201, withCancellable(apt));
    }
    case 'GET /members/me/invoices':
      return json(200, [...state.invoices].sort((x, y) => y.issuedAt.localeCompare(x.issuedAt)));
    case 'GET /members/me/notifications':
      return json(200, [...b.notifications].sort((x, y) => y.createdAt.localeCompare(x.createdAt)));
    case 'POST /members/me/notifications/read': {
      const ids = Array.isArray(body.ids) ? (body.ids as string[]) : null;
      const now = new Date().toISOString();
      b.notifications.forEach((n) => {
        if (!n.readAt && (!ids || ids.includes(n.id))) n.readAt = now;
      });
      return json(200, { unread: b.notifications.filter((n) => !n.readAt).length });
    }
    case 'GET /members/me/support':
      return json(200, {
        gymName: state.membership.gymName,
        branchName: state.membership.branchName,
        phone: '+91 80 4567 8900',
        email: 'help@ironhouse.example',
        hours: 'Mon–Sat 6 AM – 10 PM · Sun 7 AM – 1 PM',
        faqs: [
          { id: 'faq_1', question: 'How do I check in?', answer: 'Open the Check-in tab and scan the QR code at the entrance, or show your member pass to the front desk.' },
          { id: 'faq_2', question: 'Can I pause my membership?', answer: 'Yes. Go to Membership → Freeze. Freezes run 7–30 days and your gym confirms them.' },
          { id: 'faq_3', question: 'How do I cancel a trainer session?', answer: 'Open Sessions and tap Cancel. Cancellations need at least 12 hours’ notice.' },
          { id: 'faq_4', question: 'Where are my invoices?', answer: 'Profile → Payments lists every invoice. Tap one to see the details or pay it.' },
        ],
      });
    case 'GET /members/me/support/tickets':
      return json(200, [...b.tickets].sort((x, y) => y.createdAt.localeCompare(x.createdAt)));
    case 'POST /members/me/support/tickets': {
      const subject = String(body.subject ?? '').trim();
      const message = String(body.message ?? '').trim();
      const errors: Record<string, string[]> = {};
      if (subject.length < 4) errors.Subject = ['Add a short subject.'];
      if (message.length < 10) errors.Message = ['Tell us a little more.'];
      if (Object.keys(errors).length) return problem(400, 'Check the highlighted fields.', 'support.invalid', errors);
      const t = { id: mockId('tkt'), number: `SUP-${1043 + b.tickets.length}`, category: String(body.category ?? 'other'), subject, message, status: 'open' as const, createdAt: new Date().toISOString(), lastReply: null };
      b.tickets.unshift(t);
      return json(201, t);
    }
  }

  const cancel = /^\/members\/me\/appointments\/([^/]+)\/cancel$/.exec(path);
  if (route.startsWith('POST ') && cancel) {
    const apt = b.appointments.find((a) => a.id === cancel[1]);
    if (!apt) return problem(404, 'That session no longer exists.', 'appointments.not_found');
    if (!withCancellable(apt).cancellable) return problem(409, `Sessions can only be cancelled up to ${CANCEL_NOTICE_HOURS} hours before they start. Contact your trainer.`, 'appointments.too_late');
    apt.status = 'cancelled';
    return json(200, withCancellable(apt));
  }
  const inv = /^\/members\/me\/invoices\/([^/]+)$/.exec(path);
  if (route.startsWith('GET ') && inv) {
    const found = state.invoices.find((i) => i.id === decodeURIComponent(inv[1]));
    return found ? json(200, invoiceDetail(found, state)) : problem(404, 'Invoice not found.', 'payments.not_found');
  }
  const pay = /^\/members\/me\/invoices\/([^/]+)\/payment-sessions$/.exec(path);
  if (route.startsWith('POST ') && pay) {
    const found = state.invoices.find((i) => i.id === decodeURIComponent(pay[1]));
    if (!found) return problem(404, 'Invoice not found.', 'payments.not_found');
    if (found.status === 'paid') return problem(409, 'This invoice is already paid.', 'payments.already_paid');
    // Demo only: there is no payment provider in the mock, so the invoice is settled immediately.
    found.status = 'paid';
    found.paidAt = new Date().toISOString();
    notify(b, { type: 'payment', title: 'Payment received', body: `We received your payment for ${found.number}.`, link: `/payments/${found.id}` });
    return json(201, { checkoutUrl: null, status: 'paid' });
  }
  return null;
});
