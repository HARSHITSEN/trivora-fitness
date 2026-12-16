/**
 * Runtime configuration. Values come from EXPO_PUBLIC_* variables (see
 * `.env.example`). Nothing secret may be placed in EXPO_PUBLIC_* variables:
 * they are embedded in the app bundle.
 */

const rawApiUrl = process.env.EXPO_PUBLIC_API_URL ?? '';
const rawMock = process.env.EXPO_PUBLIC_USE_MOCK_API ?? 'false';

function normaliseBaseUrl(url: string): string {
  return url.replace(/\/+$/, '');
}

export type AppEnv = {
  apiBaseUrl: string;
  apiVersion: string;
  requestTimeoutMs: number;
  /**
   * Development-only in-memory API. Forced off in release builds so a
   * misconfigured production build can never authenticate against mocks.
   */
  useMockApi: boolean;
  isDev: boolean;
};

export const env: AppEnv = {
  apiBaseUrl: normaliseBaseUrl(rawApiUrl),
  apiVersion: process.env.EXPO_PUBLIC_API_VERSION ?? 'v1',
  requestTimeoutMs: 15_000,
  useMockApi: __DEV__ && rawMock === 'true',
  isDev: __DEV__,
};

/** Throws early when a release build is pointed at a non-HTTPS API. */
export function assertSecureConfig(config: AppEnv = env): void {
  if (config.useMockApi) return;
  if (!config.apiBaseUrl) {
    throw new Error('EXPO_PUBLIC_API_URL is not set. Copy .env.example to .env and configure it.');
  }
  if (!config.isDev && !config.apiBaseUrl.startsWith('https://')) {
    throw new Error('Release builds must use an HTTPS API URL.');
  }
}
