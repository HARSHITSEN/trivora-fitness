import { ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';

import { Card, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

import type { GymSummary } from '../types';
import { GymMonogram } from './GymMonogram';

export function GymListItem({ gym, onPress }: { gym: GymSummary; onPress: () => void }) {
  const { colors, spacing } = useTheme();
  const branches = `${gym.branchCount} ${gym.branchCount === 1 ? 'branch' : 'branches'}`;
  return (
    <Card onPress={onPress} padding="md" tone="outline" accessibilityLabel={`${gym.name}, ${gym.city}, ${branches}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <GymMonogram name={gym.name} size={48} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong" numberOfLines={1}>
            {gym.name}
          </Text>
          <Text variant="caption" tone="muted">
            {gym.city} · {branches}
          </Text>
        </View>
        <ChevronRight size={20} color={colors.textMuted} />
      </View>
    </Card>
  );
}
