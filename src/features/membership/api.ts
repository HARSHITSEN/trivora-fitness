import { apiClient } from '@/core/api/client';

import type { FreezeRequest, MembershipOverview, MembershipPlan, RenewalResult } from './types';

export const membershipApi = {
  overview: (signal?: AbortSignal) => apiClient.get<MembershipOverview>('/members/me/membership', { signal }),
  plans: (signal?: AbortSignal) => apiClient.get<MembershipPlan[]>('/members/me/membership/plans', { signal }),
  renew: (planId: string) => apiClient.post<RenewalResult>('/members/me/membership/renewals', { planId }),
  requestFreeze: (body: { startDate: string; days: number; reason: string }) =>
    apiClient.post<FreezeRequest>('/members/me/membership/freeze-requests', body),
};
