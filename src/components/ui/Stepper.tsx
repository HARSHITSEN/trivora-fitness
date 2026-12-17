import { Minus, Plus } from 'lucide-react-native';
import { View } from 'react-native';

import { touchTarget, useTheme } from '@/core/theme';
import { haptics } from '@/services/haptics';

import { PressableScale } from './PressableScale';
import { Text } from './Text';

export type StepperProps = {
  label: string;
  value: number | null;
  onChange: (value: number) => void;
  step: number;
  min?: number;
  max?: number;
  /** Shown after the value, e.g. "kg". */
  unit?: string;
  /** Text shown when value is null (e.g. "BW" for bodyweight). */
  emptyLabel?: string;
  disabled?: boolean;
  testID?: string;
};

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(n * 10 === Math.round(n * 10) ? 1 : 2));

/** Compact −/+ control. Exposed to screen readers as an adjustable value. */
export function Stepper({ label, value, onChange, step, min = 0, max = 999, unit, emptyLabel = '—', disabled, testID }: StepperProps) {
  const { colors, radii, spacing } = useTheme();
  const current = value ?? 0;
  const set = (n: number) => {
    const next = Math.max(min, Math.min(max, Math.round(n / step) * step));
    if (next !== value) {
      haptics.selection();
      onChange(next);
    }
  };
  const display = value === null ? emptyLabel : `${fmt(value)}${unit ? ` ${unit}` : ''}`;
  const btn = (icon: typeof Minus, onPress: () => void, a11y: string, off: boolean) => {
    const Icon = icon;
    return (
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={a11y}
        disabled={disabled || off}
        onPress={onPress}
        hitSlop={{ top: 0, bottom: 0, left: 4, right: 4 }}
        style={{ width: 40, height: touchTarget, alignItems: 'center', justifyContent: 'center', opacity: disabled || off ? 0.4 : 1 }}>
        <Icon size={18} color={colors.text} strokeWidth={2.4} />
      </PressableScale>
    );
  };
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: display }}
      accessibilityState={{ disabled }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => set(current + (e.nativeEvent.actionName === 'increment' ? step : -step))}
      style={{ flexDirection: 'row', alignItems: 'center', borderRadius: radii.sm, backgroundColor: colors.elevated, borderWidth: 1, borderColor: colors.border }}>
      {btn(Minus, () => set(current - step), `Decrease ${label}`, current <= min)}
      <Text variant="bodyStrong" align="center" style={{ minWidth: 44, paddingHorizontal: spacing.xxs, fontVariant: ['tabular-nums'] }}>
        {display}
      </Text>
      {btn(Plus, () => set(current + step), `Increase ${label}`, current >= max)}
    </View>
  );
}
