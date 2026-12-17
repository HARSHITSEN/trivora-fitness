import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { nutritionApi } from './api';
import type { NutritionDay } from './types';

export const nutritionKeys = { day: (date: string) => ['nutrition', 'day', date] as const };

export function useNutritionDay(date: string) {
  return useQuery({ queryKey: nutritionKeys.day(date), queryFn: ({ signal }) => nutritionApi.day(date, signal) });
}

export function useAddMealEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: nutritionApi.addEntry,
    onSuccess: (_entry, vars) => qc.invalidateQueries({ queryKey: nutritionKeys.day(vars.date) }),
  });
}

/** Optimistic delete: the row disappears immediately and comes back if the server refuses. */
export function useDeleteMealEntry(date: string) {
  const qc = useQueryClient();
  const key = nutritionKeys.day(date);
  return useMutation({
    mutationFn: nutritionApi.deleteEntry,
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<NutritionDay>(key);
      if (previous) qc.setQueryData<NutritionDay>(key, { ...previous, entries: previous.entries.filter((e) => e.id !== id) });
      return { previous };
    },
    onError: (_e, _id, ctx) => {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });
}
