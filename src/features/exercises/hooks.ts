import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { exercisesApi } from './api';
import type { MuscleGroup } from './types';

export const exerciseKeys = {
  list: (search: string, muscleGroup: MuscleGroup | null) => ['exercises', 'list', search, muscleGroup] as const,
  detail: (id: string) => ['exercises', 'detail', id] as const,
};

export function useExercises(search: string, muscleGroup: MuscleGroup | null) {
  return useQuery({
    queryKey: exerciseKeys.list(search.trim(), muscleGroup),
    queryFn: ({ signal }) => exercisesApi.list({ search, muscleGroup }, signal),
    placeholderData: keepPreviousData,
    staleTime: 10 * 60_000,
  });
}

export function useExercise(id: string) {
  return useQuery({ queryKey: exerciseKeys.detail(id), queryFn: ({ signal }) => exercisesApi.detail(id, signal), staleTime: 30 * 60_000, enabled: !!id });
}
