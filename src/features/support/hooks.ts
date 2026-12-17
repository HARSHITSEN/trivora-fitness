import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { supportApi } from './api';

export const supportKeys = { info: ['support', 'info'] as const, tickets: ['support', 'tickets'] as const };

export function useSupportInfo() {
  return useQuery({ queryKey: supportKeys.info, queryFn: ({ signal }) => supportApi.info(signal), staleTime: 30 * 60_000 });
}

export function useTickets() {
  return useQuery({ queryKey: supportKeys.tickets, queryFn: ({ signal }) => supportApi.tickets(signal) });
}

export function useCreateTicket() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: supportApi.create, onSuccess: () => qc.invalidateQueries({ queryKey: supportKeys.tickets }) });
}
