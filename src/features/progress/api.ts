import { apiClient } from '@/core/api/client';

import type { Measurement, NewMeasurement, ProgressOverview } from './types';

export const progressApi = {
  overview: (signal?: AbortSignal) => apiClient.get<ProgressOverview>('/members/me/progress', { signal }),
  addMeasurement: (m: NewMeasurement) => apiClient.post<Measurement>('/members/me/progress/measurements', m),
};
