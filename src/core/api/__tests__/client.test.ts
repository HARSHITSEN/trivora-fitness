import { sessionStore, type Session } from '@/core/auth/session';
import { AppError } from '@/core/errors';

import { createApiClient } from '../client';
import type { Transport, TransportRequest } from '../types';

jest.mock('@/core/config/env', () => ({
  env: { apiBaseUrl: 'https://api.test', apiVersion: 'v1', requestTimeoutMs: 1000, useMockApi: false, isDev: true },
}));

const future = () => new Date(Date.now() + 10 * 60_000).toISOString();
const session = (n: number): Session => ({ accessToken: `at${n}`, refreshToken: `rt${n}`, accessTokenExpiresAt: future() });

function res(status: number, body?: unknown) {
  return { status, headers: { get: () => null }, text: async () => (body === undefined ? '' : JSON.stringify(body)) };
}

function setup(handler: (req: TransportRequest) => ReturnType<typeof res> | Promise<ReturnType<typeof res>>) {
  const calls: TransportRequest[] = [];
  const transport: Transport = async (req) => {
    calls.push(req);
    return handler(req);
  };
  const onSessionExpired = jest.fn();
  const client = createApiClient({ baseUrl: 'https://api.test', apiVersion: 'v1', timeoutMs: 200, transport, onSessionExpired });
  return { client, calls, onSessionExpired };
}

beforeEach(async () => {
  await sessionStore.clear();
});

describe('api client', () => {
  it('builds versioned URLs with query params and bearer token', async () => {
    await sessionStore.save(session(1));
    const { client, calls } = setup(() => res(200, { ok: true }));
    await expect(client.get('/members/me', { query: { page: 2, q: 'a b', skip: undefined } })).resolves.toEqual({ ok: true });
    expect(calls[0].url).toBe('https://api.test/api/v1/members/me?page=2&q=a%20b');
    expect(calls[0].headers.Authorization).toBe('Bearer at1');
  });

  it('does not attach tokens to public calls', async () => {
    await sessionStore.save(session(1));
    const { client, calls } = setup(() => res(200, {}));
    await client.post('/auth/login', { email: 'a' }, { authenticated: false });
    expect(calls[0].headers.Authorization).toBeUndefined();
  });

  it('refreshes once on 401 and retries with the rotated token', async () => {
    await sessionStore.save(session(1));
    const { client, calls } = setup((req) => {
      if (req.path === '/auth/refresh') return res(200, session(2));
      return req.headers.Authorization === 'Bearer at2' ? res(200, { ok: 1 }) : res(401);
    });
    await expect(client.get('/x')).resolves.toEqual({ ok: 1 });
    expect(calls.map((c) => c.path)).toEqual(['/x', '/auth/refresh', '/x']);
    expect(JSON.parse(calls[1].body!)).toEqual({ refreshToken: 'rt1' });
    expect(sessionStore.get()?.refreshToken).toBe('rt2');
  });

  it('shares a single refresh across concurrent 401s', async () => {
    await sessionStore.save(session(1));
    const { client, calls } = setup(async (req) => {
      if (req.path === '/auth/refresh') {
        await new Promise((r) => setTimeout(r, 10));
        return res(200, session(2));
      }
      return req.headers.Authorization === 'Bearer at2' ? res(200, 1) : res(401);
    });
    await Promise.all([client.get('/a'), client.get('/b'), client.get('/c')]);
    expect(calls.filter((c) => c.path === '/auth/refresh')).toHaveLength(1);
  });

  it('ends the session when the refresh token is rejected', async () => {
    await sessionStore.save(session(1));
    const { client, onSessionExpired } = setup((req) => (req.path === '/auth/refresh' ? res(401) : res(401)));
    await expect(client.get('/x')).rejects.toMatchObject({ kind: 'unauthorized' });
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
    expect(sessionStore.get()).toBeNull();
  });

  it('keeps the session when refresh fails due to the network', async () => {
    await sessionStore.save(session(1));
    const { client, onSessionExpired } = setup((req) => {
      if (req.path === '/auth/refresh') throw new TypeError('Network request failed');
      return res(401);
    });
    await expect(client.get('/x')).rejects.toMatchObject({ kind: 'network' });
    expect(onSessionExpired).not.toHaveBeenCalled();
    expect(sessionStore.get()).not.toBeNull();
  });

  it('refreshes proactively when the access token is about to expire', async () => {
    await sessionStore.save({ ...session(1), accessTokenExpiresAt: new Date(Date.now() + 5_000).toISOString() });
    const { client, calls } = setup((req) => (req.path === '/auth/refresh' ? res(200, session(2)) : res(200, 'ok')));
    await client.get('/x');
    expect(calls.map((c) => c.path)).toEqual(['/auth/refresh', '/x']);
    expect(calls[1].headers.Authorization).toBe('Bearer at2');
  });

  it('rejects authenticated calls without a session', async () => {
    const { client, calls } = setup(() => res(200));
    await expect(client.get('/x')).rejects.toBeInstanceOf(AppError);
    expect(calls).toHaveLength(0);
  });

  it('times out slow requests', async () => {
    const { client } = setup(
      (req) =>
        new Promise((_, reject) => {
          req.signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
        }),
    );
    await expect(client.post('/slow', {}, { authenticated: false, timeoutMs: 20 })).rejects.toMatchObject({ kind: 'timeout' });
  });

  it('supports caller cancellation', async () => {
    const controller = new AbortController();
    const { client } = setup(
      (req) =>
        new Promise((_, reject) => {
          req.signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
        }),
    );
    const p = client.get('/slow', { authenticated: false, signal: controller.signal });
    controller.abort();
    await expect(p).rejects.toMatchObject({ kind: 'cancelled' });
  });
});
