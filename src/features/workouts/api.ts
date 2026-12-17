import { apiClient } from '@/core/api/client';

import type { WorkoutDetail, WorkoutPlan, WorkoutSession, WorkoutSessionInput } from './types';

export const workoutsApi = {
  plan: (signal?: AbortSignal) => apiClient.get<{ plan: WorkoutPlan | null }>('/members/me/workout-plan', { signal }),
  detail: (id: string, signal?: AbortSignal) => apiClient.get<WorkoutDetail>(`/members/me/workouts/${encodeURIComponent(id)}`, { signal }),
  sessions: (limit: number, signal?: AbortSignal) => apiClient.get<WorkoutSession[]>(`/members/me/workout-sessions?limit=${limit}`, { signal }),
  completeSession: (input: WorkoutSessionInput) => apiClient.post<WorkoutSession>('/members/me/workout-sessions', input),
};
