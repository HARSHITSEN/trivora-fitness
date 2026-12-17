import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { membershipApi } from './api';

export const membershipKeys = {
  overview: ['membership', 'overview'] as const,
  plans: ['membership', 'plans'] as const,
};

export function useMembershipOverview() {
  return useQuery({ queryKey: membershipKeys.overview, queryFn: ({ signal }) => membershipApi.overview(signal) });
}

export function useMembershipPlans() {
  return useQuery({ queryKey: membershipKeys.plans, queryFn: ({ signal }) => membershipApi.plans(signal), staleTime: 10 * 60_000 });
}

export function useRenewMembership() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (planId: string) => membershipApi.renew(planId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['membership'] });
      void qc.invalidateQueries({ queryKey: ['payments'] });
    },
  });
}

export function useRequestFreeze() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: membershipApi.requestFreeze,
    onSuccess: () => qc.invalidateQueries({ queryKey: membershipKeys.overview }),
  });
}
