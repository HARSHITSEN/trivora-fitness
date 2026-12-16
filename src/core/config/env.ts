/**
 * Runtime configuration. Values come from EXPO_PUBLIC_* variables (see
 * `.env.example`). Nothing secret may be placed in EXPO_PUBLIC_* variables:
 * they are embedded in the app bundle.
 */

const rawApiUrl = process.env.EXPO_PUBLIC_API_URL ?? '';
const rawMock = process.env.EXPO_PUBLIC_USE_MOCK_API ?? 'false';
/** 'production' (default) or 'preview'. Preview builds are internal demo APKs. */
const rawVariant = process.env.EXPO_PUBLIC_APP_VARIANT === 'preview' ? 'preview' : 'production';

function normaliseBaseUrl(url: string): string {
  return url.replace(/\/+$/, '');
}

export type AppEnv = {
  apiBaseUrl: string;
  apiVersion: string;
  requestTimeoutMs: number;
  variant: 'production' | 'preview';
  /**
   * In-memory demo API. Only possible in development or in an explicitly
   * labelled internal preview build; production builds can never use it.
   */
  useMockApi: boolean;
  isDev: boolean;
};

export const env: AppEnv = {
  apiBaseUrl: normaliseBaseUrl(rawApiUrl),
  apiVersion: process.env.EXPO_PUBLIC_API_VERSION ?? 'v1',
  requestTimeoutMs: 15_000,
  variant: rawVariant,
  useMockApi: rawMock === 'true' && (__DEV__ || rawVariant === 'preview'),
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
