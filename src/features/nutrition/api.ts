import { apiClient } from '@/core/api/client';

import type { MealEntry, NewMealEntry, NutritionDay } from './types';

export const nutritionApi = {
  day: (date: string, signal?: AbortSignal) => apiClient.get<NutritionDay>(`/members/me/nutrition/days/${date}`, { signal }),
  addEntry: (entry: NewMealEntry) => apiClient.post<MealEntry>('/members/me/nutrition/entries', entry),
  deleteEntry: (id: string) => apiClient.delete<void>(`/members/me/nutrition/entries/${encodeURIComponent(id)}`),
};
