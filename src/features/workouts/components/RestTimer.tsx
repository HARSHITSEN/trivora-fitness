import { Plus, SkipForward } from 'lucide-react-native';
import { View } from 'react-native';

import { Button, ProgressBar, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

import { formatClock } from '../format';

export function RestTimer({ remainingMs, totalSeconds, onAdd, onSkip }: { remainingMs: number; totalSeconds: number; onAdd: () => void; onSkip: () => void }) {
  const { colors, spacing, radii } = useTheme();
  const seconds = Math.ceil(remainingMs / 1000);
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ gap: spacing.sm, padding: spacing.md, borderRadius: radii.lg, backgroundColor: colors.elevated, borderWidth: 1, borderColor: colors.borderStrong }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Text variant="label" tone="accent">
            Rest
          </Text>
          <Text variant="display" accessibilityLabel={`${seconds} seconds of rest left`} style={{ fontVariant: ['tabular-nums'] }}>
            {formatClock(seconds)}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.xs }}>
          <Button label="15s" leadingIcon={Plus} variant="secondary" size="md" fullWidth={false} onPress={onAdd} accessibilityHint="Adds 15 seconds of rest" testID="rest-add" />
          <Button label="Skip" leadingIcon={SkipForward} variant="ghost" size="md" fullWidth={false} onPress={onSkip} testID="rest-skip" />
        </View>
      </View>
      <ProgressBar progress={totalSeconds > 0 ? remainingMs / (totalSeconds * 1000) : 0} height={4} />
    </View>
  );
}
