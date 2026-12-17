import { router } from 'expo-router';
import { RefreshCw, Snowflake } from 'lucide-react-native';
import { View } from 'react-native';

import { EmptyState, ErrorState } from '@/components/feedback';
import { DetailLayout } from '@/components/layouts/DetailLayout';
import { Badge, Button, Card, Divider, SectionHeader, Skeleton, Text } from '@/components/ui';
import { useAuthStore } from '@/core/auth';
import { useTheme } from '@/core/theme';
import { formatDate } from '@/utils/date';

import { MembershipCard } from '../components/MembershipCard';
import { useMembershipOverview } from '../hooks';
import { membershipProgress, statusLabel, statusTone } from '../status';

function Row({ label, value }: { label: string; value: string }) {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm }}>
      <Text variant="body" tone="muted">
        {label}
      </Text>
      <Text variant="bodyStrong">{value}</Text>
    </View>
  );
}

const freezeTone = { pending: 'warning', approved: 'success', rejected: 'error' } as const;

export function MembershipScreen() {
  const { spacing, radii } = useTheme();
  const user = useAuthStore((s) => s.user);
  const overview = useMembershipOverview();
  const memberName = user ? `${user.firstName} ${user.lastName}` : 'Member';

  return (
    <DetailLayout title="Membership" eyebrow="Your plan" refreshing={overview.isRefetching} onRefresh={() => overview.refetch()}>
      {overview.isPending ? (
        <View style={{ gap: spacing.lg }}>
          <Skeleton height={240} radius={radii.lg} />
          <Skeleton height={180} radius={radii.lg} />
        </View>
      ) : overview.isError ? (
        <ErrorState error={overview.error} onRetry={() => overview.refetch()} />
      ) : !overview.data.current ? (
        <EmptyState title="No active membership" message="Ask your gym to activate a plan, or choose one below." actionLabel="View plans" onAction={() => router.push('/membership/renew')} />
      ) : (
        <>
          <MembershipCard membership={overview.data.current} memberName={memberName} />
          <Card style={{ gap: 0 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs }}>
              <Text variant="label" tone="muted">
                Details
              </Text>
              <Badge label={statusLabel[overview.data.current.status]} tone={statusTone[overview.data.current.status]} />
            </View>
            <Row label="Started" value={formatDate(overview.data.current.startDate)} />
            <Divider />
            <Row label="Expires" value={formatDate(overview.data.current.endDate)} />
            <Divider />
            <Row label="Days remaining" value={String(membershipProgress(overview.data.current).remainingDays)} />
            <Divider />
            <Row label="Branch" value={overview.data.current.branchName} />
          </Card>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button label="Renew" leadingIcon={RefreshCw} onPress={() => router.push('/membership/renew')} style={{ flex: 1 }} testID="membership-renew" />
            <Button
              label="Freeze"
              variant="secondary"
              leadingIcon={Snowflake}
              onPress={() => router.push('/membership/freeze')}
              disabled={overview.data.freezeRequests.some((f) => f.status === 'pending') || overview.data.current.status === 'expired'}
              accessibilityHint="Pause your membership for a while"
              style={{ flex: 1 }}
              testID="membership-freeze"
            />
          </View>
        </>
      )}

      {overview.data && overview.data.freezeRequests.length > 0 ? (
        <View>
          <SectionHeader title="Freeze requests" />
          <Card padding="md">
            {overview.data.freezeRequests.map((f, i) => (
              <View key={f.id}>
                {i > 0 ? <Divider /> : null}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.md }}>
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyStrong">
                      {f.days} days from {formatDate(f.startDate)}
                    </Text>
                    {f.reason ? (
                      <Text variant="caption" tone="muted" numberOfLines={1}>
                        {f.reason}
                      </Text>
                    ) : null}
                  </View>
                  <Badge label={f.status} tone={freezeTone[f.status]} />
                </View>
              </View>
            ))}
          </Card>
        </View>
      ) : null}

      {overview.data && overview.data.history.length > 0 ? (
        <View>
          <SectionHeader title="History" />
          <Card padding="md">
            {overview.data.history.map((m, i) => (
              <View key={m.id}>
                {i > 0 ? <Divider /> : null}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm }}>
                  <View>
                    <Text variant="bodyStrong">{m.planName}</Text>
                    <Text variant="caption" tone="muted">
                      {formatDate(m.startDate)} – {formatDate(m.endDate)}
                    </Text>
                  </View>
                  <Badge label={statusLabel[m.status]} tone={statusTone[m.status]} />
                </View>
              </View>
            ))}
          </Card>
        </View>
      ) : null}
    </DetailLayout>
  );
}
