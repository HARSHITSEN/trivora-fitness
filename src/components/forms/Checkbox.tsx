import { Check } from 'lucide-react-native';
import { type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { touchTarget, useTheme } from '@/core/theme';
import { Text } from '@/components/ui/Text';
import { haptics } from '@/services/haptics';

export type CheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  accessibilityLabel: string;
  error?: string;
};

export function Checkbox({ checked, onChange, label, accessibilityLabel, error }: CheckboxProps) {
  const { colors, spacing, radii } = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={accessibilityLabel}
        onPress={() => {
          haptics.selection();
          onChange(!checked);
        }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: touchTarget }}>
        <View
          style={{
            width: 24,
            height: 24,
            borderRadius: radii.xs,
            borderWidth: 1.5,
            borderColor: error ? colors.error : checked ? colors.primary : colors.borderStrong,
            backgroundColor: checked ? colors.primary : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          {checked ? <Check size={16} color={colors.onPrimary} strokeWidth={3} /> : null}
        </View>
        <View style={{ flex: 1 }}>{typeof label === 'string' ? <Text variant="body">{label}</Text> : label}</View>
      </Pressable>
      {error ? (
        <Text variant="caption" tone="error">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
