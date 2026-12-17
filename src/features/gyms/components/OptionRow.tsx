import { ChevronRight, type LucideProps } from 'lucide-react-native';
import { type ComponentType } from 'react';
import { View } from 'react-native';

import { Card, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

export function OptionRow({
  icon: Icon,
  title,
  description,
  onPress,
  testID,
}: {
  icon: ComponentType<LucideProps>;
  title: string;
  description: string;
  onPress: () => void;
  testID?: string;
}) {
  const { colors, spacing, radii } = useTheme();
  return (
    <Card onPress={onPress} accessibilityLabel={`${title}. ${description}`} padding="md" tone="outline">
      <View testID={testID} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View style={{ width: 44, height: 44, borderRadius: radii.sm, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={22} color={colors.textAccent} strokeWidth={2} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong">{title}</Text>
          <Text variant="caption" tone="muted">
            {description}
          </Text>
        </View>
        <ChevronRight size={20} color={colors.textMuted} />
      </View>
    </Card>
  );
}
