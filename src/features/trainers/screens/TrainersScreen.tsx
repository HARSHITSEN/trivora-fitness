import { router } from 'expo-router';
import { Users } from 'lucide-react-native';
import { View } from 'react-native';

import { EmptyState, ErrorState } from '@/components/feedback';
import { DetailLayout } from '@/components/layouts/DetailLayout';
import { Button, Skeleton } from '@/components/ui';
import { useTheme } from '@/core/theme';

import { TrainerCard } from '../components/TrainerCard';
import { useTrainers } from '../hooks';

export function TrainersScreen() {
  const { spacing, radii } = useTheme();
  const trainers = useTrainers();
  return (
    <DetailLayout
      title="Trainers"
      eyebrow="Book a session"
      fallbackHref="/profile"
      refreshing={trainers.isRefetching}
      onRefresh={() => trainers.refetch()}
      trailing={<Button label="My sessions" variant="ghost" size="md" fullWidth={false} onPress={() => router.push('/appointments')} />}>
      {trainers.isPending ? (
        <View style={{ gap: spacing.md }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={150} radius={radii.lg} />
          ))}
        </View>
      ) : trainers.isError ? (
        <ErrorState error={trainers.error} onRetry={() => trainers.refetch()} />
      ) : trainers.data.length === 0 ? (
        <EmptyState icon={Users} title="No trainers listed" message="Your gym hasn’t added trainers to the app yet. Ask at the front desk." />
      ) : (
        <View style={{ gap: spacing.md }}>
          {trainers.data.map((t) => (
            <TrainerCard key={t.id} trainer={t} onPress={() => router.push({ pathname: '/trainers/[trainerId]', params: { trainerId: t.id } })} />
          ))}
        </View>
      )}
    </DetailLayout>
  );
}
