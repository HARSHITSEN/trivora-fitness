import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/core/api/client';

import type { Dashboard } from './types';

export const dashboardApi = {
  get: (signal?: AbortSignal) => apiClient.get<Dashboard>('/members/me/dashboard', { signal }),
};

export function useDashboard() {
  return useQuery({ queryKey: ['dashboard'], queryFn: ({ signal }) => dashboardApi.get(signal) });
}
