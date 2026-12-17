import { router } from 'expo-router';
import { Bell, Dumbbell } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';

import { EmptyState, ErrorState } from '@/components/feedback';
import { TabScreen } from '@/components/layouts/TabScreen';
import { Avatar, Card, Divider, IconButton, SectionHeader, Text } from '@/components/ui';
import { useAuthStore } from '@/core/auth';
import { useTheme } from '@/core/theme';
import { MembershipCard } from '@/features/membership/components/MembershipCard';

import { useDashboard } from '../api';
import { AchievementChip } from '../components/AchievementChip';
import { ActivitySummary } from '../components/ActivitySummary';
import { AnnouncementItem } from '../components/AnnouncementItem';
import { DashboardSkeleton } from '../components/DashboardSkeleton';
import { QuickActions } from '../components/QuickActions';
import { TodayWorkoutCard } from '../components/TodayWorkoutCard';
import { UpcomingSessionCard } from '../components/UpcomingSessionCard';
import { greetingFor } from '../greeting';

export function HomeScreen() {
  const { spacing, layout } = useTheme();
  const user = useAuthStore((s) => s.user);
  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Member';
  const dashboard = useDashboard();
  const unread = dashboard.data?.unreadNotifications ?? 0;

  const header = (
    <TabScreen
      eyebrow={greetingFor()}
      title={user?.firstName ?? 'Welcome back'}
      trailing={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <IconButton
            icon={Bell}
            accessibilityLabel={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
            badge={unread > 0}
            onPress={() => router.push('/notifications')}
            testID="home-notifications"
          />
          <Avatar name={fullName} uri={user?.avatarUrl} size={48} />
        </View>
      }
      refreshing={dashboard.isRefetching}
      onRefresh={() => dashboard.refetch()}>
      {dashboard.isPending ? (
        <DashboardSkeleton />
      ) : dashboard.isError ? (
        <ErrorState error={dashboard.error} onRetry={() => dashboard.refetch()} />
      ) : (
        <>
          {dashboard.data.membership ? (
            <MembershipCard membership={dashboard.data.membership} memberName={fullName} compact onPress={() => router.push('/membership')} />
          ) : (
            <Card>
              <Text variant="bodyStrong">No active membership</Text>
              <Text variant="body" tone="muted">
                Your gym hasn’t activated a plan for you yet. Ask at the front desk.
              </Text>
            </Card>
          )}

          <QuickActions />

          {dashboard.data.todayWorkout ? (
            <TodayWorkoutCard workout={dashboard.data.todayWorkout} />
          ) : (
            <Card tone="outline">
              <EmptyState icon={Dumbbell} title="Rest day" message="No workout is scheduled for today. Recovery is part of the plan." />
            </Card>
          )}

          <ActivitySummary activity={dashboard.data.activity} />

          {dashboard.data.upcomingSession ? (
            <View>
              <SectionHeader title="Upcoming session" />
              <UpcomingSessionCard session={dashboard.data.upcomingSession} onPress={() => router.push('/appointments')} />
            </View>
          ) : null}

          {dashboard.data.achievements.length > 0 ? (
            <View>
              <SectionHeader title="Recent achievements" />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -layout.screenPadding }}
                contentContainerStyle={{ paddingHorizontal: layout.screenPadding, gap: spacing.sm }}>
                {dashboard.data.achievements.map((a) => (
                  <AchievementChip key={a.id} item={a} />
                ))}
              </ScrollView>
            </View>
          ) : null}

          {dashboard.data.announcements.length > 0 ? (
            <View>
              <SectionHeader title="From your gym" />
              <Card padding="md">
                {dashboard.data.announcements.map((a, i) => (
                  <View key={a.id}>
                    {i > 0 ? <Divider /> : null}
                    <AnnouncementItem item={a} />
                  </View>
                ))}
              </Card>
            </View>
          ) : null}
        </>
      )}
    </TabScreen>
  );
  return header;
}
