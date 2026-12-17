import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { ChevronDown, ChevronUp, Clock, Mail, MessageSquarePlus, Phone } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ErrorState, toast } from '@/components/feedback';
import { DetailLayout } from '@/components/layouts/DetailLayout';
import { Badge, Button, Card, Divider, PressableScale, SectionHeader, Skeleton, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { formatDate } from '@/utils/date';

import { useSupportInfo, useTickets } from '../hooks';
import { ticketCategoryLabel, type TicketStatus } from '../types';

const statusLabel: Record<TicketStatus, string> = { open: 'Open', inProgress: 'In progress', resolved: 'Resolved' };
const statusTone = { open: 'warning', inProgress: 'primary', resolved: 'success' } as const;

async function openLink(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    toast.error('Couldn’t open that', 'Your device has no app for this action.');
  }
}

export function SupportScreen() {
  const { colors, spacing, radii } = useTheme();
  const info = useSupportInfo();
  const tickets = useTickets();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <DetailLayout
      title="Help & support"
      eyebrow="We’re here to help"
      fallbackHref="/profile"
      refreshing={tickets.isRefetching}
      onRefresh={() => {
        void info.refetch();
        void tickets.refetch();
      }}
      footer={<Button label="New Request" leadingIcon={MessageSquarePlus} onPress={() => router.push('/support/new')} testID="support-new" />}>
      {info.isPending ? (
        <Skeleton height={160} radius={radii.lg} />
      ) : info.isError ? (
        <ErrorState error={info.error} onRetry={() => info.refetch()} />
      ) : (
        <>
          <Card style={{ gap: spacing.md }}>
            <View style={{ gap: 2 }}>
              <Text variant="label" tone="muted">
                Contact your gym
              </Text>
              <Text variant="heading">
                {info.data.gymName} · {info.data.branchName}
              </Text>
              {info.data.hours ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs }}>
                  <Clock size={14} color={colors.textMuted} />
                  <Text variant="caption" tone="muted">
                    {info.data.hours}
                  </Text>
                </View>
              ) : null}
            </View>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              {info.data.phone ? (
                <Button label="Call" leadingIcon={Phone} variant="secondary" size="md" style={{ flex: 1 }} fullWidth={false} onPress={() => openLink(`tel:${(info.data.phone ?? "").replace(/\s/g, '')}`)} accessibilityHint={`Calls ${info.data.phone}`} />
              ) : null}
              {info.data.email ? (
                <Button label="Email" leadingIcon={Mail} variant="secondary" size="md" style={{ flex: 1 }} fullWidth={false} onPress={() => openLink(`mailto:${info.data.email}`)} accessibilityHint={`Emails ${info.data.email}`} />
              ) : null}
            </View>
          </Card>

          {info.data.faqs.length > 0 ? (
            <View>
              <SectionHeader title="Common questions" />
              <Card padding="md">
                {info.data.faqs.map((f, i) => {
                  const expanded = open === f.id;
                  const Chevron = expanded ? ChevronUp : ChevronDown;
                  return (
                    <View key={f.id}>
                      {i > 0 ? <Divider /> : null}
                      <PressableScale
                        accessibilityRole="button"
                        accessibilityState={{ expanded }}
                        accessibilityLabel={f.question}
                        onPress={() => setOpen(expanded ? null : f.id)}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm, minHeight: 44 }}>
                        <Text variant="bodyStrong" style={{ flex: 1 }}>
                          {f.question}
                        </Text>
                        <Chevron size={18} color={colors.textMuted} />
                      </PressableScale>
                      {expanded ? (
                        <Text variant="body" tone="muted" style={{ paddingBottom: spacing.sm }}>
                          {f.answer}
                        </Text>
                      ) : null}
                    </View>
                  );
                })}
              </Card>
            </View>
          ) : null}
        </>
      )}

      {tickets.data && tickets.data.length > 0 ? (
        <View>
          <SectionHeader title="Your requests" />
          <Card padding="md">
            {tickets.data.map((t, i) => (
              <View key={t.id}>
                {i > 0 ? <Divider /> : null}
                <View style={{ paddingVertical: spacing.sm, gap: spacing.xxs }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                    <Text variant="bodyStrong" style={{ flex: 1 }} numberOfLines={1}>
                      {t.subject}
                    </Text>
                    <Badge label={statusLabel[t.status]} tone={statusTone[t.status]} />
                  </View>
                  <Text variant="caption" tone="muted">
                    {t.number} · {ticketCategoryLabel[t.category]} · {formatDate(t.createdAt)}
                  </Text>
                  {t.lastReply ? (
                    <Text variant="caption" tone="accent" numberOfLines={2}>
                      {t.lastReply.from}: {t.lastReply.body}
                    </Text>
                  ) : null}
                </View>
              </View>
            ))}
          </Card>
        </View>
      ) : null}
    </DetailLayout>
  );
}
