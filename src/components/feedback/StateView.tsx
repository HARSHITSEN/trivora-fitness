import { type ComponentType } from 'react';
import { View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';

import { useTheme } from '@/core/theme';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';

export type StateViewProps = {
  icon: ComponentType<LucideProps>;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'neutral' | 'error';
};

/** Shared layout for empty, error, offline and permission states. */
export function StateView({ icon: Icon, title, message, actionLabel, onAction, tone = 'neutral' }: StateViewProps) {
  const { colors, spacing, radii } = useTheme();
  return (
    <View
      accessibilityRole="summary"
      style={{ alignItems: 'center', paddingVertical: spacing['3xl'], paddingHorizontal: spacing.xl, gap: spacing.md }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: radii.lg,
          backgroundColor: tone === 'error' ? colors.errorSoft : colors.primarySoft,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: spacing.xs,
        }}>
        <Icon size={28} color={tone === 'error' ? colors.error : colors.textAccent} strokeWidth={2} />
      </View>
      <Text variant="heading" align="center">
        {title}
      </Text>
      <Text variant="body" tone="muted" align="center" style={{ maxWidth: 320 }}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          size="md"
          fullWidth={false}
          style={{ marginTop: spacing.xs }}
        />
      ) : null}
    </View>
  );
}
