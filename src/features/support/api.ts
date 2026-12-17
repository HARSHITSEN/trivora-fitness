import { apiClient } from '@/core/api/client';

import type { NewTicket, SupportInfo, Ticket } from './types';

export const supportApi = {
  info: (signal?: AbortSignal) => apiClient.get<SupportInfo>('/members/me/support', { signal }),
  tickets: (signal?: AbortSignal) => apiClient.get<Ticket[]>('/members/me/support/tickets', { signal }),
  create: (body: NewTicket) => apiClient.post<Ticket>('/members/me/support/tickets', body),
};
