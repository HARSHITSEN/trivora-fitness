import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { notificationsApi } from './api';
import type { AppNotification } from './types';

export const notificationKeys = { list: ['notifications'] as const };

export function useNotifications() {
  return useQuery({ queryKey: notificationKeys.list, queryFn: ({ signal }) => notificationsApi.list(signal) });
}

/** Optimistically marks notifications read so the badge clears immediately. */
export function useMarkNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids?: string[]) => notificationsApi.markRead(ids),
    onMutate: async (ids) => {
      await qc.cancelQueries({ queryKey: notificationKeys.list });
      const previous = qc.getQueryData<AppNotification[]>(notificationKeys.list);
      const now = new Date().toISOString();
      if (previous) qc.setQueryData<AppNotification[]>(notificationKeys.list, previous.map((n) => (!ids || ids.includes(n.id) ? { ...n, readAt: n.readAt ?? now } : n)));
      return { previous };
    },
    onError: (_e, _ids, ctx) => {
      if (ctx?.previous) qc.setQueryData(notificationKeys.list, ctx.previous);
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: notificationKeys.list });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
