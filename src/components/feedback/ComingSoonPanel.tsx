import { type ComponentType } from 'react';
import { View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/core/theme';

/**
 * Honest placeholder for a tab whose module ships in a later phase. It has no
 * action, so there is never a button that does nothing.
 */
export function ComingSoonPanel({
  icon: Icon,
  title,
  description,
  highlights,
}: {
  icon: ComponentType<LucideProps>;
  title: string;
  description: string;
  highlights: string[];
}) {
  const { colors, spacing, radii } = useTheme();
  return (
    <Card padding="xl" style={{ gap: spacing.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ width: 52, height: 52, borderRadius: radii.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={26} color={colors.textAccent} strokeWidth={2} />
        </View>
        <Badge label="In development" tone="neutral" />
      </View>
      <View style={{ gap: spacing.xs }}>
        <Text variant="heading">{title}</Text>
        <Text variant="body" tone="muted">
          {description}
        </Text>
      </View>
      <View style={{ gap: spacing.sm }}>
        {highlights.map((h) => (
          <View key={h} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary }} />
            <Text variant="body">{h}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
