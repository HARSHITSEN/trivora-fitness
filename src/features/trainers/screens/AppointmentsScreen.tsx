import { router } from 'expo-router';
import { CalendarX } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { EmptyState, ErrorState, toast } from '@/components/feedback';
import { DetailLayout } from '@/components/layouts/DetailLayout';
import { Button, Card, ConfirmSheet, Divider, SectionHeader, Skeleton } from '@/components/ui';
import { getErrorMessage } from '@/core/errors/AppError';
import { useTheme } from '@/core/theme';
import { useNow } from '@/hooks/useNow';
import { formatDateTime } from '@/utils/date';

import { splitAppointments } from '../appointments';
import { AppointmentRow } from '../components/AppointmentRow';
import { useAppointments, useCancelAppointment } from '../hooks';
import type { Appointment } from '../types';

export function AppointmentsScreen() {
  const { radii } = useTheme();
  const appointments = useAppointments();
  const cancel = useCancelAppointment();
  const [toCancel, setToCancel] = useState<Appointment | null>(null);
  const now = useNow(60_000);
  const groups = splitAppointments(appointments.data ?? [], now);

  return (
    <DetailLayout
      title="Sessions"
      eyebrow="Trainer appointments"
      fallbackHref="/profile"
      refreshing={appointments.isRefetching}
      onRefresh={() => appointments.refetch()}
      footer={<Button label="Book a Session" onPress={() => router.push('/trainers')} testID="appointments-book" />}>
      {appointments.isPending ? (
        <Skeleton height={200} radius={radii.lg} />
      ) : appointments.isError ? (
        <ErrorState error={appointments.error} onRetry={() => appointments.refetch()} />
      ) : (
        <>
          <View>
            <SectionHeader title="Upcoming" />
            {groups.upcoming.length === 0 ? (
              <Card tone="outline">
                <EmptyState icon={CalendarX} title="No upcoming sessions" message="Book time with a trainer for technique, programming or recovery." />
              </Card>
            ) : (
              <Card padding="md">
                {groups.upcoming.map((a, i) => (
                  <View key={a.id}>
                    {i > 0 ? <Divider /> : null}
                    <AppointmentRow appointment={a} onCancel={() => setToCancel(a)} />
                  </View>
                ))}
              </Card>
            )}
          </View>
          {groups.past.length > 0 ? (
            <View>
              <SectionHeader title="Past" />
              <Card padding="md">
                {groups.past.map((a, i) => (
                  <View key={a.id}>
                    {i > 0 ? <Divider /> : null}
                    <AppointmentRow appointment={a} />
                  </View>
                ))}
              </Card>
            </View>
          ) : null}
        </>
      )}
      <ConfirmSheet
        visible={!!toCancel}
        title="Cancel this session?"
        message={toCancel ? `${toCancel.title} on ${formatDateTime(toCancel.startsAt)}. Your trainer will be notified.` : undefined}
        onDismiss={() => setToCancel(null)}
        actions={[
          {
            label: 'Cancel Session',
            variant: 'danger',
            testID: 'confirm-cancel-session',
            onPress: () => {
              const a = toCancel;
              setToCancel(null);
              if (!a) return;
              cancel.mutate(a.id, {
                onSuccess: () => toast.info('Session cancelled'),
                onError: (e) => toast.error('Couldn’t cancel', getErrorMessage(e)),
              });
            },
          },
          { label: 'Keep it', variant: 'ghost', onPress: () => setToCancel(null) },
        ]}
      />
    </DetailLayout>
  );
}
