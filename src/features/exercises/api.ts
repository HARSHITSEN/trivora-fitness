import { apiClient } from '@/core/api/client';

import type { Exercise, ExerciseSummary, MuscleGroup } from './types';

export const exercisesApi = {
  /** The gym's exercise library. Tenant is resolved server-side from the access token. */
  list: (params: { search?: string; muscleGroup?: MuscleGroup | null }, signal?: AbortSignal) => {
    const q = new URLSearchParams();
    if (params.search?.trim()) q.set('search', params.search.trim());
    if (params.muscleGroup) q.set('muscleGroup', params.muscleGroup);
    const qs = q.toString();
    return apiClient.get<ExerciseSummary[]>(`/exercises${qs ? `?${qs}` : ''}`, { signal });
  },
  detail: (id: string, signal?: AbortSignal) => apiClient.get<Exercise>(`/exercises/${encodeURIComponent(id)}`, { signal }),
};
