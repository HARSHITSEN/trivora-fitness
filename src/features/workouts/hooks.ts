import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { workoutsApi } from './api';

export const workoutKeys = {
  plan: ['workouts', 'plan'] as const,
  detail: (id: string) => ['workouts', 'detail', id] as const,
  sessions: (limit: number) => ['workouts', 'sessions', limit] as const,
};

export function useWorkoutPlan() {
  return useQuery({ queryKey: workoutKeys.plan, queryFn: ({ signal }) => workoutsApi.plan(signal) });
}

export function useWorkout(id: string) {
  return useQuery({ queryKey: workoutKeys.detail(id), queryFn: ({ signal }) => workoutsApi.detail(id, signal), enabled: !!id });
}

export function useWorkoutSessions(limit = 20) {
  return useQuery({ queryKey: workoutKeys.sessions(limit), queryFn: ({ signal }) => workoutsApi.sessions(limit, signal) });
}

export function useCompleteWorkout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: workoutsApi.completeSession,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['workouts'] });
      void qc.invalidateQueries({ queryKey: ['progress'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
