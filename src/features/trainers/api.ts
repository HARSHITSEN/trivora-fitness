import { apiClient } from '@/core/api/client';

import type { Appointment, NewAppointment, Slot, Trainer } from './types';

export const trainersApi = {
  list: (signal?: AbortSignal) => apiClient.get<Trainer[]>('/trainers', { signal }),
  detail: (id: string, signal?: AbortSignal) => apiClient.get<Trainer>(`/trainers/${encodeURIComponent(id)}`, { signal }),
  availability: (id: string, date: string, signal?: AbortSignal) => apiClient.get<Slot[]>(`/trainers/${encodeURIComponent(id)}/availability?date=${date}`, { signal }),
  appointments: (signal?: AbortSignal) => apiClient.get<Appointment[]>('/members/me/appointments', { signal }),
  book: (body: NewAppointment) => apiClient.post<Appointment>('/members/me/appointments', body),
  cancel: (id: string) => apiClient.post<Appointment>(`/members/me/appointments/${encodeURIComponent(id)}/cancel`),
};
