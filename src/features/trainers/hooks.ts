import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { trainersApi } from './api';

export const trainerKeys = {
  list: ['trainers', 'list'] as const,
  detail: (id: string) => ['trainers', 'detail', id] as const,
  availability: (id: string, date: string) => ['trainers', 'availability', id, date] as const,
  appointments: ['appointments'] as const,
};

export function useTrainers() {
  return useQuery({ queryKey: trainerKeys.list, queryFn: ({ signal }) => trainersApi.list(signal), staleTime: 10 * 60_000 });
}

export function useTrainer(id: string) {
  return useQuery({ queryKey: trainerKeys.detail(id), queryFn: ({ signal }) => trainersApi.detail(id, signal), enabled: !!id });
}

export function useAvailability(id: string, date: string) {
  return useQuery({ queryKey: trainerKeys.availability(id, date), queryFn: ({ signal }) => trainersApi.availability(id, date, signal), enabled: !!id });
}

export function useAppointments() {
  return useQuery({ queryKey: trainerKeys.appointments, queryFn: ({ signal }) => trainersApi.appointments(signal) });
}

function useInvalidateBookings() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: trainerKeys.appointments });
    void qc.invalidateQueries({ queryKey: ['trainers', 'availability'] });
    void qc.invalidateQueries({ queryKey: ['dashboard'] });
    void qc.invalidateQueries({ queryKey: ['notifications'] });
  };
}

export function useBookAppointment() {
  const invalidate = useInvalidateBookings();
  return useMutation({ mutationFn: trainersApi.book, onSuccess: invalidate });
}

export function useCancelAppointment() {
  const invalidate = useInvalidateBookings();
  return useMutation({ mutationFn: trainersApi.cancel, onSuccess: invalidate });
}
