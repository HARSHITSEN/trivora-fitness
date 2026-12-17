import { ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';

import { Avatar, Card, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { formatMoney } from '@/utils/date';

import type { Trainer } from '../types';

export const sessionPriceText = (t: Trainer) => (t.sessionPriceMinor === null ? 'Included in your plan' : `${formatMoney(t.sessionPriceMinor, t.currency)} per session`);

export function TrainerCard({ trainer, onPress }: { trainer: Trainer; onPress: () => void }) {
  const { colors, spacing, radii } = useTheme();
  return (
    <Card onPress={onPress} accessibilityLabel={`${trainer.name}, ${trainer.headline}, ${sessionPriceText(trainer)}`} style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Avatar name={trainer.name} uri={trainer.avatarUrl} size={56} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="subheading">{trainer.name}</Text>
          <Text variant="caption" tone="muted">
            {trainer.headline} · {trainer.experienceYears} yrs
          </Text>
        </View>
        <ChevronRight size={18} color={colors.textMuted} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        {trainer.specialties.map((s) => (
          <View key={s} style={{ paddingHorizontal: spacing.sm, paddingVertical: spacing.xxs, borderRadius: radii.pill, backgroundColor: colors.elevated }}>
            <Text variant="caption">{s}</Text>
          </View>
        ))}
      </View>
      <Text variant="caption" tone="accent">
        {sessionPriceText(trainer)} · {trainer.sessionMinutes} min
      </Text>
    </Card>
  );
}
