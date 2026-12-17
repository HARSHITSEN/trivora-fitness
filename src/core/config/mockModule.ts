/**
 * The only door to the demo API. The condition is written with inline
 * EXPO_PUBLIC_* values and __DEV__ so Metro constant-folds it and drops the
 * whole mock (and its demo credentials) from production bundles. CI checks this.
 */
export function loadMockModule(): typeof import('@/core/mock/mockTransport') | null {
  if (process.env.EXPO_PUBLIC_USE_MOCK_API === 'true' && (__DEV__ || process.env.EXPO_PUBLIC_APP_VARIANT === 'preview')) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('@/core/mock/mockTransport') as typeof import('@/core/mock/mockTransport');
  }
  return null;
}
