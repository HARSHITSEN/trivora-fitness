import { View } from 'react-native';

import { Text } from '@/components/ui';
import { initialsOf } from '@/components/ui/Avatar';
import { useTheme } from '@/core/theme';

/** Square gym mark used until gyms upload their own logo. */
export function GymMonogram({ name, size = 52 }: { name: string; size?: number }) {
  const { colors, radii } = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        height: size,
        borderRadius: radii.md,
        backgroundColor: colors.elevated,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text variant={size >= 64 ? 'title' : 'subheading'} tone="accent">
        {initialsOf(name)}
      </Text>
    </View>
  );
}
