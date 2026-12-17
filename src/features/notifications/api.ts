import { apiClient } from '@/core/api/client';

import type { AppNotification } from './types';

export const notificationsApi = {
  list: (signal?: AbortSignal) => apiClient.get<AppNotification[]>('/members/me/notifications', { signal }),
  /** Marks the given notifications read, or all of them when `ids` is omitted. */
  markRead: (ids?: string[]) => apiClient.post<{ unread: number }>('/members/me/notifications/read', ids ? { ids } : {}),
};
