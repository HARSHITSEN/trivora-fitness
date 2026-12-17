import { CalendarClock, MapPin } from 'lucide-react-native';
import { View } from 'react-native';

import { Badge, Button, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { formatDateTime } from '@/utils/date';

import { appointmentStatusLabel, appointmentStatusTone } from '../appointments';
import type { Appointment } from '../types';

export function AppointmentRow({ appointment, onCancel }: { appointment: Appointment; onCancel?: () => void }) {
  const { colors, spacing, radii } = useTheme();
  return (
    <View style={{ gap: spacing.sm, paddingVertical: spacing.sm }}>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <View style={{ width: 44, height: 44, borderRadius: radii.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <CalendarClock size={20} color={colors.textAccent} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm }}>
            <Text variant="bodyStrong" style={{ flex: 1 }} numberOfLines={2}>
              {appointment.title}
            </Text>
            <Badge label={appointmentStatusLabel[appointment.status]} tone={appointmentStatusTone[appointment.status]} />
          </View>
          <Text variant="caption" tone="muted">
            {formatDateTime(appointment.startsAt)} · {appointment.durationMinutes} min · {appointment.trainerName}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs }}>
            <MapPin size={12} color={colors.textMuted} />
            <Text variant="caption" tone="muted">
              {appointment.location}
            </Text>
          </View>
          {appointment.note ? (
            <Text variant="caption" tone="accent">
              {appointment.note}
            </Text>
          ) : null}
        </View>
      </View>
      {onCancel ? (
        appointment.cancellable ? (
          <Button label="Cancel Session" variant="ghost" size="md" onPress={onCancel} testID={`cancel-${appointment.id}`} />
        ) : (
          <Text variant="caption" tone="muted">
            Less than 12 hours to go. Contact your trainer to change this session.
          </Text>
        )
      ) : null}
    </View>
  );
}
