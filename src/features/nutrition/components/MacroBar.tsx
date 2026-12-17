import { View } from 'react-native';

import { ProgressBar, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

import { targetFraction } from '../totals';

export function MacroBar({ label, value, target }: { label: string; value: number; target: number | null }) {
  const { spacing } = useTheme();
  const fraction = targetFraction(value, target);
  const text = target ? `${Math.round(value)} / ${target} g` : `${Math.round(value)} g`;
  return (
    <View style={{ flex: 1, gap: spacing.xxs }}>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text variant="bodyStrong" style={{ fontVariant: ['tabular-nums'] }}>
        {text}
      </Text>
      {fraction !== null ? <ProgressBar progress={fraction} height={4} accessibilityLabel={`${label} ${text}`} /> : null}
    </View>
  );
}
