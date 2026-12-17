import { type Href, router } from 'expo-router';
import { CreditCard, Dumbbell, type LucideProps, Salad, ScanQrCode } from 'lucide-react-native';
import { type ComponentType } from 'react';
import { View } from 'react-native';

import { PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

type Action = { label: string; icon: ComponentType<LucideProps>; href: Href };

const actions: Action[] = [
  { label: 'Check in', icon: ScanQrCode, href: '/check-in' },
  { label: 'Membership', icon: CreditCard, href: '/membership' },
  { label: 'Workouts', icon: Dumbbell, href: '/workout' },
  { label: 'Nutrition', icon: Salad, href: '/nutrition' },
];

export function QuickActions() {
  const { colors, spacing, radii } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      {actions.map(({ label, icon: Icon, href }) => (
        <PressableScale
          key={label}
          accessibilityLabel={label}
          onPress={() => router.push(href)}
          style={{ flex: 1, alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.md, borderRadius: radii.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
          <Icon size={22} color={colors.textAccent} strokeWidth={2} />
          <Text variant="caption" numberOfLines={1}>
            {label}
          </Text>
        </PressableScale>
      ))}
    </View>
  );
}
