import { apiClient } from '@/core/api/client';

import type { AttendanceSummary, CheckInResult, MemberPass } from './types';

export const attendanceApi = {
  pass: (signal?: AbortSignal) => apiClient.get<MemberPass>('/members/me/attendance/pass', { signal }),
  summary: (month: string, signal?: AbortSignal) =>
    apiClient.get<AttendanceSummary>('/members/me/attendance', { query: { month }, signal }),
  /** The server validates the scanned gym code, membership and duplicates. */
  checkIn: (gymCode: string) => apiClient.post<CheckInResult>('/members/me/attendance/check-ins', { gymCode }),
};
