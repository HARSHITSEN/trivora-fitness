import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { progressApi } from './api';

export const progressKeys = { overview: ['progress', 'overview'] as const };

export function useProgress() {
  return useQuery({ queryKey: progressKeys.overview, queryFn: ({ signal }) => progressApi.overview(signal) });
}

export function useAddMeasurement() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: progressApi.addMeasurement, onSuccess: () => qc.invalidateQueries({ queryKey: ['progress'] }) });
}
