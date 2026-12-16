import { Check, Circle } from 'lucide-react-native';
import { View } from 'react-native';

import { useTheme } from '@/core/theme';
import { Text } from '@/components/ui/Text';
import { PASSWORD_RULES } from '@/validation/fields';

/** Live checklist so members know the rules before they submit. */
export function PasswordRequirements({ value }: { value: string }) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xxs + 2 }} accessibilityLabel="Password requirements">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(value);
        return (
          <View key={rule.label} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
            {met ? (
              <Check size={14} color={colors.success} strokeWidth={3} />
            ) : (
              <Circle size={14} color={colors.textMuted} strokeWidth={2} />
            )}
            <Text variant="caption" tone={met ? 'success' : 'muted'} accessibilityLabel={`${rule.label}, ${met ? 'met' : 'not met'}`}>
              {rule.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
