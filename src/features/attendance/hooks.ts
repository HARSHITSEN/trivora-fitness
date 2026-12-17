import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { monthKey } from '@/utils/date';

import { attendanceApi } from './api';

export const attendanceKeys = {
  pass: ['attendance', 'pass'] as const,
  summary: (month: string) => ['attendance', 'summary', month] as const,
};

/** The pass token rotates; refresh it a little before it expires. */
export function useMemberPass() {
  return useQuery({
    queryKey: attendanceKeys.pass,
    queryFn: ({ signal }) => attendanceApi.pass(signal),
    staleTime: 30_000,
    refetchInterval: (q) => {
      const exp = q.state.data ? Date.parse(q.state.data.expiresAt) : NaN;
      return Number.isNaN(exp) ? 60_000 : Math.max(5_000, exp - Date.now() - 10_000);
    },
  });
}

export function useAttendanceSummary(month = monthKey()) {
  return useQuery({ queryKey: attendanceKeys.summary(month), queryFn: ({ signal }) => attendanceApi.summary(month, signal) });
}

export function useCheckIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (gymCode: string) => attendanceApi.checkIn(gymCode),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['attendance'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
