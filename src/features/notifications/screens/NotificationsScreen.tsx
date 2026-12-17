import { router } from 'expo-router';
import { Bell, BellOff, CalendarClock, CreditCard, Dumbbell, Megaphone, type LucideProps, ReceiptText } from 'lucide-react-native';
import { type ComponentType } from 'react';
import { View } from 'react-native';

import { EmptyState, ErrorState } from '@/components/feedback';
import { DetailLayout } from '@/components/layouts/DetailLayout';
import { Button, Card, Divider, PressableScale, SectionHeader, Skeleton, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { formatDateTime } from '@/utils/date';

import { useMarkNotificationsRead, useNotifications } from '../hooks';
import { safeNotificationHref } from '../links';
import type { AppNotification, NotificationType } from '../types';

const icons: Record<NotificationType, ComponentType<LucideProps>> = {
  membership: CreditCard,
  payment: ReceiptText,
  appointment: CalendarClock,
  workout: Dumbbell,
  announcement: Megaphone,
  general: Bell,
};

function isToday(iso: string) {
  return new Date(iso).toDateString() === new Date().toDateString();
}

export function NotificationsScreen() {
  const { colors, spacing, radii } = useTheme();
  const list = useNotifications();
  const markRead = useMarkNotificationsRead();
  const unread = (list.data ?? []).filter((n) => !n.readAt).length;

  const open = (n: AppNotification) => {
    if (!n.readAt) markRead.mutate([n.id]);
    const href = safeNotificationHref(n.link);
    if (href) router.push(href);
  };

  const sections = [
    { title: 'Today', items: (list.data ?? []).filter((n) => isToday(n.createdAt)) },
    { title: 'Earlier', items: (list.data ?? []).filter((n) => !isToday(n.createdAt)) },
  ].filter((s) => s.items.length > 0);

  return (
    <DetailLayout
      title="Notifications"
      eyebrow={unread > 0 ? `${unread} unread` : 'All caught up'}
      refreshing={list.isRefetching}
      onRefresh={() => list.refetch()}
      trailing={unread > 0 ? <Button label="Mark all read" variant="ghost" size="md" fullWidth={false} onPress={() => markRead.mutate(undefined)} testID="notifications-read-all" /> : null}>
      {list.isPending ? (
        <Skeleton height={260} radius={radii.lg} />
      ) : list.isError ? (
        <ErrorState error={list.error} onRetry={() => list.refetch()} />
      ) : list.data.length === 0 ? (
        <EmptyState icon={BellOff} title="No notifications" message="Session reminders, payments and gym news will show up here." />
      ) : (
        sections.map((s) => (
          <View key={s.title}>
            <SectionHeader title={s.title} />
            <Card padding="md">
              {s.items.map((n, i) => {
                const Icon = icons[n.type] ?? Bell;
                return (
                  <View key={n.id}>
                    {i > 0 ? <Divider /> : null}
                    <PressableScale
                      accessibilityRole="button"
                      accessibilityLabel={`${n.readAt ? '' : 'Unread. '}${n.title}. ${n.body}. ${formatDateTime(n.createdAt)}`}
                      onPress={() => open(n)}
                      style={{ flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.sm }}>
                      <View style={{ width: 40, height: 40, borderRadius: radii.md, backgroundColor: n.readAt ? colors.elevated : colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon size={18} color={n.readAt ? colors.textMuted : colors.textAccent} />
                      </View>
                      <View style={{ flex: 1, gap: 2 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                          <Text variant="bodyStrong" style={{ flex: 1 }}>
                            {n.title}
                          </Text>
                          {!n.readAt ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }} /> : null}
                        </View>
                        <Text variant="body" tone="muted">
                          {n.body}
                        </Text>
                        <Text variant="caption" tone="muted">
                          {formatDateTime(n.createdAt)}
                        </Text>
                      </View>
                    </PressableScale>
                  </View>
                );
              })}
            </Card>
          </View>
        ))
      )}
    </DetailLayout>
  );
}
