import { createApiClient } from '@/core/api/client';
import { sessionStore } from '@/core/auth/session';

import { MOCK_DEMO_ACCOUNT, mockTransport } from '../mockTransport';

jest.mock('@/core/config/env', () => ({
  env: { apiBaseUrl: '', apiVersion: 'v1', requestTimeoutMs: 5000, useMockApi: false, isDev: true, variant: 'production' },
}));

const client = createApiClient({ baseUrl: 'https://mock', apiVersion: 'v1', timeoutMs: 5000, transport: mockTransport });

async function signIn() {
  const res = await client.post<{ status: string; session: never }>('/auth/login', MOCK_DEMO_ACCOUNT, { authenticated: false });
  await sessionStore.save(res.session);
}

describe('mock gym flow (contract smoke test)', () => {
  beforeAll(signIn);

  it('rejects unknown invitation codes with a field error', async () => {
    await expect(client.post('/gyms/invitations/resolve', { code: 'NOPE' })).rejects.toMatchObject({
      kind: 'notFound',
      fieldErrors: { code: [expect.any(String)] },
    });
  });

  it('refuses an invitation used for another branch', async () => {
    await expect(
      client.post('/members/me/gym-memberships', { gymId: 'gym_pulse', branchId: 'br_bandra', invitationCode: 'PULSE-ANDHERI' }),
    ).rejects.toMatchObject({ kind: 'forbidden' });
  });

  it('joins immediately with a valid invitation', async () => {
    const preview = await client.post<{ gym: { id: string; branches: { id: string }[] } }>('/gyms/invitations/resolve', { code: 'ironhouse' });
    const res = await client.post<{ status: string; user: { gyms: unknown[] } }>('/members/me/gym-memberships', {
      gymId: preview.gym.id,
      branchId: preview.gym.branches[0].id,
      invitationCode: 'IRONHOUSE',
    });
    expect(res.status).toBe('active');
    expect(res.user.gyms).toHaveLength(1);
  });
});

describe('mock attendance (contract smoke test)', () => {
  it('checks in once per day and rejects other branches', async () => {
    await expect(client.post('/members/me/attendance/check-ins', { gymCode: 'trivora://checkin?branch=br_koramangala' })).rejects.toMatchObject({
      kind: 'forbidden',
    });
    // Seeded visits never include today, so the first check-in succeeds.
    await expect(client.post('/members/me/attendance/check-ins', { gymCode: 'trivora://checkin?branch=br_indiranagar' })).resolves.toMatchObject({
      visit: { branchName: 'Indiranagar' },
    });
    await expect(client.post('/members/me/attendance/check-ins', { gymCode: 'trivora://checkin?branch=br_indiranagar' })).rejects.toMatchObject({
      kind: 'conflict',
    });
  });

  it('issues a short-lived pass token', async () => {
    const pass = await client.get<{ token: string; expiresAt: string }>('/members/me/attendance/pass');
    expect(pass.token).toMatch(/^TRVPASS\./);
    expect(Date.parse(pass.expiresAt) - Date.now()).toBeLessThanOrEqual(60_000);
  });
});

describe('mock fitness (contract smoke test)', () => {
  it('serves a plan whose workouts have exercises', async () => {
    const { plan } = await client.get<{ plan: { workouts: { id: string }[] } | null }>('/members/me/workout-plan');
    expect(plan?.workouts.length).toBeGreaterThan(0);
    const detail = await client.get<{ exercises: { sets: unknown[] }[] }>(`/members/me/workouts/${plan!.workouts[0].id}`);
    expect(detail.exercises.length).toBeGreaterThan(0);
  });

  it('records a workout session idempotently', async () => {
    const body = {
      clientSessionId: 'cs_test_1',
      workoutId: 'wo_upper',
      startedAt: new Date(Date.now() - 45 * 60_000).toISOString(),
      completedAt: new Date().toISOString(),
      sets: [{ exerciseId: 'ex_bench', setIndex: 0, reps: 8, weightKg: 50 }],
    };
    const first = await client.post<{ id: string; volumeKg: number; durationMinutes: number }>('/members/me/workout-sessions', body);
    expect(first.volumeKg).toBe(400);
    expect(first.durationMinutes).toBe(45);
    const retry = await client.post<{ id: string }>('/members/me/workout-sessions', body);
    expect(retry.id).toBe(first.id);
    await expect(client.post('/members/me/workout-sessions', { ...body, clientSessionId: 'cs_test_2', sets: [] })).rejects.toMatchObject({ kind: 'validation' });
  });

  it('filters the exercise library', async () => {
    const legs = await client.get<{ muscleGroup: string }[]>('/exercises?muscleGroup=legs');
    expect(legs.length).toBeGreaterThan(0);
    expect(legs.every((e) => e.muscleGroup === 'legs')).toBe(true);
    const search = await client.get<{ name: string }[]>('/exercises?search=bench');
    expect(search.map((e) => e.name)).toContain('Barbell Bench Press');
  });

  it('adds and deletes nutrition entries', async () => {
    const date = '2026-12-01';
    const entry = await client.post<{ id: string }>('/members/me/nutrition/entries', { date, mealType: 'lunch', name: 'Dal rice', calories: 600, proteinG: 20, carbsG: 90, fatG: 12 });
    let day = await client.get<{ entries: { id: string }[] }>(`/members/me/nutrition/days/${date}`);
    expect(day.entries.map((e) => e.id)).toContain(entry.id);
    await client.delete(`/members/me/nutrition/entries/${entry.id}`);
    day = await client.get<{ entries: { id: string }[] }>(`/members/me/nutrition/days/${date}`);
    expect(day.entries).toHaveLength(0);
  });

  it('validates measurements and returns them in the overview', async () => {
    await expect(client.post('/members/me/progress/measurements', { recordedOn: '2026-12-01', weightKg: 5 })).rejects.toMatchObject({ kind: 'validation' });
    await client.post('/members/me/progress/measurements', { recordedOn: '2026-12-01', weightKg: 78.4, bodyFatPct: null, waistCm: null, heightCm: null });
    const overview = await client.get<{ measurements: { weightKg: number; recordedBy: string }[]; weeklyWorkouts: unknown[] }>('/members/me/progress');
    expect(overview.measurements.some((m) => m.weightKg === 78.4 && m.recordedBy === 'member')).toBe(true);
    expect(overview.weeklyWorkouts).toHaveLength(8);
  });
});

describe('mock business (contract smoke test)', () => {
  it('books a free slot once and refuses the same slot again', async () => {
    const date = new Date(Date.now() + 3 * 86_400_000);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const slots = await client.get<{ startsAt: string; available: boolean }[]>(`/trainers/tr_kabir/availability?date=${key}`);
    const free = slots.find((s) => s.available);
    expect(free).toBeDefined();
    const apt = await client.post<{ id: string; cancellable: boolean }>('/members/me/appointments', { trainerId: 'tr_kabir', startsAt: free!.startsAt, note: '' });
    expect(apt.cancellable).toBe(true);
    await expect(client.post('/members/me/appointments', { trainerId: 'tr_kabir', startsAt: free!.startsAt, note: '' })).rejects.toMatchObject({ kind: 'conflict' });
    await expect(client.post(`/members/me/appointments/${apt.id}/cancel`)).resolves.toMatchObject({ status: 'cancelled' });
  });

  it('pays a due invoice once', async () => {
    const renewal = await client.post<{ invoiceId: string }>('/members/me/membership/renewals', { planId: 'plan_monthly' });
    await expect(client.post(`/members/me/invoices/${renewal.invoiceId}/payment-sessions`, { returnUrl: 'trivora://payments/return' })).resolves.toMatchObject({ status: 'paid' });
    await expect(client.get(`/members/me/invoices/${renewal.invoiceId}`)).resolves.toMatchObject({ status: 'paid' });
    await expect(client.post(`/members/me/invoices/${renewal.invoiceId}/payment-sessions`, { returnUrl: 'x' })).rejects.toMatchObject({ kind: 'conflict' });
  });

  it('marks notifications read', async () => {
    const res = await client.post<{ unread: number }>('/members/me/notifications/read', {});
    expect(res.unread).toBe(0);
  });
});
