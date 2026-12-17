import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '@/core/auth';

import { gymsApi } from './api';
import type { JoinGymRequest } from './types';

export const gymKeys = {
  all: ['gyms'] as const,
  search: (q: string) => ['gyms', 'search', q] as const,
  detail: (id: string) => ['gyms', 'detail', id] as const,
};

export function useResolveInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => gymsApi.resolveInvitation(code),
    onSuccess: (preview) => {
      queryClient.setQueryData(gymKeys.detail(preview.gym.id), preview.gym);
    },
  });
}

export function useGymSearch(query: string) {
  const q = query.trim();
  return useQuery({
    queryKey: gymKeys.search(q),
    queryFn: ({ signal }) => gymsApi.search(q, signal),
    enabled: q.length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });
}

export function useGymDetail(gymId: string | undefined) {
  return useQuery({
    queryKey: gymKeys.detail(gymId ?? ''),
    queryFn: ({ signal }) => gymsApi.detail(gymId!, signal),
    enabled: Boolean(gymId),
  });
}

export function useJoinGym() {
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: (body: JoinGymRequest) => gymsApi.join(body),
    onSuccess: (res) => setUser(res.user),
  });
}
