import { env } from '@/core/config/env';
import { AppError } from '@/core/errors';
import { isAccessTokenExpiring, type Session, sessionStore } from '@/core/auth/session';

import { endpoints } from './endpoints';
import { errorFromException, errorFromResponse } from './normalizeError';
import type { HttpMethod, QueryParams, Transport, TransportRequest } from './types';

export type RequestOptions = {
  query?: QueryParams;
  body?: unknown;
  signal?: AbortSignal;
  /** Attach the bearer token and refresh on 401. Default true. */
  authenticated?: boolean;
  timeoutMs?: number;
  headers?: Record<string, string>;
};

type ClientConfig = {
  baseUrl: string;
  apiVersion: string;
  timeoutMs: number;
  transport: Transport;
  /** Called when the refresh token is rejected; the app must sign out. */
  onSessionExpired?: () => void;
};

const fetchTransport: Transport = (req) =>
  fetch(req.url, { method: req.method, headers: req.headers, body: req.body, signal: req.signal });

function buildQuery(query?: QueryParams): string {
  if (!query) return '';
  const params = Object.entries(query)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  return params.length ? `?${params.join('&')}` : '';
}

async function parseBody(text: string): Promise<unknown> {
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

type RefreshResponse = Session;

export function createApiClient(config: ClientConfig) {
  let refreshInFlight: Promise<Session | null> | null = null;

  async function send<T>(method: HttpMethod, path: string, options: RequestOptions, token?: string): Promise<T> {
    const controller = new AbortController();
    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, options.timeoutMs ?? config.timeoutMs);

    const onExternalAbort = () => controller.abort();
    if (options.signal) {
      if (options.signal.aborted) controller.abort();
      else options.signal.addEventListener('abort', onExternalAbort);
    }

    const headers: Record<string, string> = {
      Accept: 'application/json',
      'X-Client': 'trivora-member-app',
      ...options.headers,
    };
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;

    const request: TransportRequest = {
      method,
      path,
      url: `${config.baseUrl}/api/${config.apiVersion}${path}${buildQuery(options.query)}`,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller.signal,
    };

    try {
      const response = await config.transport(request);
      const body = await parseBody(await response.text());
      if (response.status >= 200 && response.status < 300) {
        return body as T;
      }
      throw errorFromResponse(response.status, body);
    } catch (error) {
      throw errorFromException(error, timedOut);
    } finally {
      clearTimeout(timeout);
      options.signal?.removeEventListener('abort', onExternalAbort);
    }
  }

  /**
   * Rotates the refresh token. Concurrent callers share one in-flight request
   * so a burst of 401s results in exactly one refresh.
   */
  function refreshSession(): Promise<Session | null> {
    if (refreshInFlight) return refreshInFlight;
    const existing = sessionStore.get();
    if (!existing) return Promise.resolve(null);

    refreshInFlight = send<RefreshResponse>('POST', endpoints.auth.refresh, {
      body: { refreshToken: existing.refreshToken },
    })
      .then(async (session) => {
        await sessionStore.save(session);
        return session;
      })
      .catch(async (error: unknown) => {
        // Only a definitive rejection ends the session; network errors keep it.
        if (error instanceof AppError && (error.kind === 'unauthorized' || error.kind === 'forbidden' || error.kind === 'validation')) {
          await sessionStore.clear();
          config.onSessionExpired?.();
          return null;
        }
        throw error;
      })
      .finally(() => {
        refreshInFlight = null;
      });

    return refreshInFlight;
  }

  async function request<T>(method: HttpMethod, path: string, options: RequestOptions = {}): Promise<T> {
    const authenticated = options.authenticated ?? true;
    if (!authenticated) return send<T>(method, path, options);

    let session = sessionStore.get();
    if (session && isAccessTokenExpiring(session)) {
      session = await refreshSession();
    }
    if (!session) {
      throw new AppError({ kind: 'unauthorized', status: 401, message: 'Please sign in to continue.' });
    }

    try {
      return await send<T>(method, path, options, session.accessToken);
    } catch (error) {
      if (error instanceof AppError && error.kind === 'unauthorized') {
        const refreshed = await refreshSession();
        if (!refreshed) throw error;
        return send<T>(method, path, options, refreshed.accessToken);
      }
      throw error;
    }
  }

  return {
    request,
    refreshSession,
    get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, options),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>('POST', path, { ...options, body }),
    put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>('PUT', path, { ...options, body }),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>('PATCH', path, { ...options, body }),
    delete: <T>(path: string, options?: RequestOptions) => request<T>('DELETE', path, options),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;

let sessionExpiredHandler: (() => void) | undefined;

/** The auth store registers itself here to react to refresh failures. */
export function onSessionExpired(handler: () => void) {
  sessionExpiredHandler = handler;
}

function resolveTransport(): Transport {
  if (env.useMockApi) {
    // Loaded lazily so mock code is never evaluated unless explicitly enabled.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { mockTransport } = require('@/core/mock/mockTransport') as typeof import('@/core/mock/mockTransport');
    return mockTransport;
  }
  return fetchTransport;
}

export const apiClient = createApiClient({
  baseUrl: env.useMockApi ? 'https://mock.trivora.local' : env.apiBaseUrl,
  apiVersion: env.apiVersion,
  timeoutMs: env.requestTimeoutMs,
  transport: resolveTransport(),
  onSessionExpired: () => sessionExpiredHandler?.(),
});
