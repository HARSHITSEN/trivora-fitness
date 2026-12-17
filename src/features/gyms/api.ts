import { apiClient } from '@/core/api/client';
import { endpoints } from '@/core/api/endpoints';

import type { GymDetail, GymSummary, InvitationPreview, JoinGymRequest, JoinGymResponse } from './types';

/**
 * Gym discovery and joining. The server decides which gyms are visible and
 * whether a join is approved; the app never grants itself tenant access.
 */
export const gymsApi = {
  resolveInvitation: (code: string, signal?: AbortSignal) =>
    apiClient.post<InvitationPreview>(endpoints.gyms.resolveInvitation, { code }, { signal }),

  search: (query: string, signal?: AbortSignal) =>
    apiClient.get<GymSummary[]>(endpoints.gyms.search, { query: { q: query }, signal }),

  detail: (gymId: string, signal?: AbortSignal) => apiClient.get<GymDetail>(endpoints.gyms.detail(gymId), { signal }),

  join: (body: JoinGymRequest) => apiClient.post<JoinGymResponse>(endpoints.gyms.join, body),
};
