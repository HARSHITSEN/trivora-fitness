import { router } from 'expo-router';
import { ClipboardList, Library, Salad } from 'lucide-react-native';
import { View } from 'react-native';

import { EmptyState, ErrorState } from '@/components/feedback';
import { TabScreen } from '@/components/layouts/TabScreen';
import { Card, Divider, IconButton, ProgressBar, SectionHeader, Skeleton, Text } from '@/components/ui';
import { useAuthStore } from '@/core/auth';
import { useTheme } from '@/core/theme';
import { TodayWorkoutCard } from '@/features/dashboard/components/TodayWorkoutCard';

import { ResumeWorkoutBanner } from '../components/ResumeWorkoutBanner';
import { SessionRow } from '../components/SessionRow';
import { ShortcutCard } from '../components/ShortcutCard';
import { WeekSchedule } from '../components/WeekSchedule';
import { WorkoutRow } from '../components/WorkoutRow';
import { useActiveDraft } from '../draftStore';
import { useWorkoutPlan, useWorkoutSessions } from '../hooks';

export function WorkoutsScreen() {
  const { spacing, radii } = useTheme();
  const userId = useAuthStore((s) => s.user?.id);
  const draft = useActiveDraft(userId);
  const plan = useWorkoutPlan();
  const sessions = useWorkoutSessions(3);
  const p = plan.data?.plan;
  const today = p?.workouts.find((w) => w.id === p.todayWorkoutId) ?? null;

  return (
    <TabScreen
      eyebrow="Training"
      title="Workout"
      refreshing={plan.isRefetching}
      onRefresh={() => {
        void plan.refetch();
        void sessions.refetch();
      }}
      trailing={<IconButton icon={Library} accessibilityLabel="Exercise library" onPress={() => router.push('/exercises')} />}>
      {draft ? <ResumeWorkoutBanner draft={draft} /> : null}

      {plan.isPending ? (
        <View style={{ gap: spacing.lg }}>
          <Skeleton height={150} radius={radii.lg} />
          <Skeleton height={64} radius={radii.md} />
          <Skeleton height={220} radius={radii.lg} />
        </View>
      ) : plan.isError ? (
        <ErrorState error={plan.error} onRetry={() => plan.refetch()} />
      ) : !p ? (
        <Card tone="outline">
          <EmptyState
            icon={ClipboardList}
            title="No plan assigned yet"
            message="Your trainer will assign a workout plan here. Meanwhile, browse your gym’s exercise library."
            actionLabel="Browse exercises"
            onAction={() => router.push('/exercises')}
          />
        </Card>
      ) : (
        <>
          <Card style={{ gap: spacing.sm }}>
            <Text variant="label" tone="muted">
              Current plan
            </Text>
            <Text variant="heading">{p.name}</Text>
            <Text variant="body" tone="muted">
              {p.goal}
              {p.trainerName ? ` · Coach ${p.trainerName}` : ''}
            </Text>
            {p.totalWeeks ? (
              <View style={{ gap: spacing.xs, marginTop: spacing.xs }}>
                <ProgressBar progress={p.weekNumber / p.totalWeeks} accessibilityLabel={`Week ${p.weekNumber} of ${p.totalWeeks}`} />
                <Text variant="caption" tone="muted">
                  Week {p.weekNumber} of {p.totalWeeks}
                </Text>
              </View>
            ) : null}
          </Card>

          <View>
            <SectionHeader title="This week" />
            <WeekSchedule workouts={p.workouts} />
          </View>

          {today ? (
            <TodayWorkoutCard workout={{ ...today, trainerName: p.trainerName }} actionLabel={draft?.workoutId === today.id ? 'View Workout' : 'Start Workout'} />
          ) : (
            <Card tone="outline">
              <Text variant="bodyStrong">Rest day</Text>
              <Text variant="body" tone="muted">
                Nothing is scheduled today. You can still do any workout from your plan below.
              </Text>
            </Card>
          )}

          <View>
            <SectionHeader title="Plan workouts" />
            <Card padding="md">
              {p.workouts.map((w, i) => (
                <View key={w.id}>
                  {i > 0 ? <Divider /> : null}
                  <WorkoutRow workout={w} isToday={w.id === p.todayWorkoutId} onPress={() => router.push({ pathname: '/workouts/[workoutId]', params: { workoutId: w.id } })} />
                </View>
              ))}
            </Card>
          </View>
        </>
      )}

      {sessions.data && sessions.data.length > 0 ? (
        <View>
          <SectionHeader title="Recent sessions" actionLabel="See all" onAction={() => router.push('/workouts/history')} />
          <Card padding="md">
            {sessions.data.map((s, i) => (
              <View key={s.id}>
                {i > 0 ? <Divider /> : null}
                <SessionRow session={s} />
              </View>
            ))}
          </Card>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <ShortcutCard icon={Library} title="Exercise library" caption="Form guides" onPress={() => router.push('/exercises')} />
        <ShortcutCard icon={Salad} title="Nutrition" caption="Log meals" onPress={() => router.push('/nutrition')} />
      </View>
    </TabScreen>
  );
}
