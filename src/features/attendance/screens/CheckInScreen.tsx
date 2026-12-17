import { router } from 'expo-router';
import { CalendarCheck, ScanQrCode } from 'lucide-react-native';
import { View } from 'react-native';

import { EmptyState, ErrorState } from '@/components/feedback';
import { TabScreen } from '@/components/layouts/TabScreen';
import { Button, Card, Divider, SectionHeader, Skeleton, StatTile, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { formatDate, formatTime } from '@/utils/date';

import { MemberPassCard } from '../components/MemberPassCard';
import { useAttendanceSummary, useMemberPass } from '../hooks';

export function CheckInScreen() {
  const { spacing, radii } = useTheme();
  const pass = useMemberPass();
  const summary = useAttendanceSummary();

  return (
    <TabScreen
      eyebrow="Attendance"
      title="Check-in"
      refreshing={pass.isRefetching || summary.isRefetching}
      onRefresh={() => {
        void pass.refetch();
        void summary.refetch();
      }}>
      {pass.isPending ? (
        <Skeleton height={400} radius={radii.lg} />
      ) : pass.isError ? (
        <ErrorState error={pass.error} onRetry={() => pass.refetch()} />
      ) : (
        <MemberPassCard pass={pass.data} />
      )}

      <Button label="Scan Gym QR Code" variant="secondary" leadingIcon={ScanQrCode} onPress={() => router.push('/check-in-scan')} testID="checkin-scan" />

      <View>
        <SectionHeader title="This month" />
        {summary.isPending ? (
          <Skeleton height={96} radius={radii.md} />
        ) : summary.isError ? (
          <ErrorState error={summary.error} onRetry={() => summary.refetch()} />
        ) : (
          <View style={{ gap: spacing.xl }}>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <StatTile
                value={String(summary.data.stats.visitsThisMonth)}
                label="Visits"
                caption={`${summary.data.stats.visitsLastMonth} last month`}
              />
              <StatTile value={String(summary.data.stats.averagePerWeek)} label="Per week" />
              <StatTile value={String(summary.data.stats.currentStreakDays)} label="Streak" />
            </View>
            <View>
              <SectionHeader title="Recent visits" />
              {summary.data.visits.length === 0 ? (
                <Card tone="outline">
                  <EmptyState icon={CalendarCheck} title="No visits yet this month" message="Your check-ins will appear here." />
                </Card>
              ) : (
                <Card padding="md">
                  {summary.data.visits.slice(0, 8).map((v, i) => (
                    <View key={v.id}>
                      {i > 0 ? <Divider /> : null}
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm }}>
                        <View>
                          <Text variant="bodyStrong">{formatDate(v.checkedInAt)}</Text>
                          <Text variant="caption" tone="muted">
                            {v.branchName}
                          </Text>
                        </View>
                        <Text variant="body" tone="muted">
                          {formatTime(v.checkedInAt)}
                          {v.checkedOutAt ? ` – ${formatTime(v.checkedOutAt)}` : ''}
                        </Text>
                      </View>
                    </View>
                  ))}
                </Card>
              )}
            </View>
          </View>
        )}
      </View>
    </TabScreen>
  );
}
