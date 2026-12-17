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
