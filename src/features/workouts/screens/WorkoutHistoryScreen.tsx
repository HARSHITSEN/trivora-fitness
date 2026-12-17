import { router } from 'expo-router';
import { History } from 'lucide-react-native';
import { View } from 'react-native';

import { EmptyState, ErrorState } from '@/components/feedback';
import { DetailLayout } from '@/components/layouts/DetailLayout';
import { Card, Divider, Skeleton } from '@/components/ui';
import { useTheme } from '@/core/theme';

import { SessionRow } from '../components/SessionRow';
import { useWorkoutSessions } from '../hooks';

export function WorkoutHistoryScreen() {
  const { radii } = useTheme();
  const sessions = useWorkoutSessions(50);
  return (
    <DetailLayout title="Workout history" eyebrow="Training" fallbackHref="/workout" refreshing={sessions.isRefetching} onRefresh={() => sessions.refetch()}>
      {sessions.isPending ? (
        <Skeleton height={320} radius={radii.lg} />
      ) : sessions.isError ? (
        <ErrorState error={sessions.error} onRetry={() => sessions.refetch()} />
      ) : sessions.data.length === 0 ? (
        <EmptyState icon={History} title="No workouts yet" message="Finished workouts show up here." actionLabel="Go to my plan" onAction={() => router.replace('/workout')} />
      ) : (
        <Card padding="md">
          {sessions.data.map((s, i) => (
            <View key={s.id}>
              {i > 0 ? <Divider /> : null}
              <SessionRow session={s} />
            </View>
          ))}
        </Card>
      )}
    </DetailLayout>
  );
}
