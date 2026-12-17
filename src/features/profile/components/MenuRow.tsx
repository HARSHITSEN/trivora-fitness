import { ChevronRight, type LucideProps } from 'lucide-react-native';
import { type ComponentType } from 'react';
import { View } from 'react-native';

import { PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

export function MenuRow({ icon: Icon, label, caption, onPress, testID }: { icon: ComponentType<LucideProps>; label: string; caption?: string; onPress: () => void; testID?: string }) {
  const { colors, spacing, radii } = useTheme();
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={caption ? `${label}, ${caption}` : label} onPress={onPress} testID={testID} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, minHeight: 52 }}>
      <View style={{ width: 36, height: 36, borderRadius: radii.sm, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={18} color={colors.textAccent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{label}</Text>
        {caption ? (
          <Text variant="caption" tone="muted">
            {caption}
          </Text>
        ) : null}
      </View>
      <ChevronRight size={18} color={colors.textMuted} />
    </PressableScale>
  );
}
