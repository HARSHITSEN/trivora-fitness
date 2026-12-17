import type { LucideProps } from 'lucide-react-native';
import { type ComponentType } from 'react';
import { View } from 'react-native';

import { PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

/** Half-width navigation tile. */
export function ShortcutCard({ icon: Icon, title, caption, onPress }: { icon: ComponentType<LucideProps>; title: string; caption: string; onPress: () => void }) {
  const { colors, spacing, radii } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${caption}`}
      onPress={onPress}
      style={{ flex: 1, gap: spacing.sm, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
      <Icon size={22} color={colors.textAccent} />
      <View style={{ gap: 2 }}>
        <Text variant="bodyStrong">{title}</Text>
        <Text variant="caption" tone="muted">
          {caption}
        </Text>
      </View>
    </PressableScale>
  );
}
