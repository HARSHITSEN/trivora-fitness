import { CalendarClock, MapPin } from 'lucide-react-native';
import { View } from 'react-native';

import { Card, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { formatDateTime } from '@/utils/date';

import type { UpcomingSession } from '../types';

export function UpcomingSessionCard({ session, onPress }: { session: UpcomingSession; onPress?: () => void }) {
  const { colors, spacing, radii } = useTheme();
  return (
    <Card tone="outline" padding="md" onPress={onPress} accessibilityLabel={`Upcoming session: ${session.title} with ${session.trainerName}, ${formatDateTime(session.startsAt)}`}>
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
        <View style={{ width: 48, height: 48, borderRadius: radii.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <CalendarClock size={22} color={colors.textAccent} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong">{session.title}</Text>
          <Text variant="caption" tone="muted">
            {formatDateTime(session.startsAt)} · {session.trainerName}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs }}>
            <MapPin size={12} color={colors.textMuted} />
            <Text variant="caption" tone="muted">
              {session.location}
            </Text>
          </View>
        </View>
      </View>
    </Card>
  );
}
