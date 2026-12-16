import { View } from 'react-native';

import { type SemanticColors, useTheme } from '@/core/theme';

import { Text, type TextTone } from './Text';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error';

const map: Record<BadgeTone, { bg: keyof SemanticColors; fg: TextTone }> = {
  neutral: { bg: 'elevated', fg: 'muted' },
  primary: { bg: 'primarySoft', fg: 'accent' },
  success: { bg: 'successSoft', fg: 'success' },
  warning: { bg: 'warningSoft', fg: 'warning' },
  error: { bg: 'errorSoft', fg: 'error' },
};

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  const { colors, radii, spacing } = useTheme();
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor: colors[map[tone].bg],
        borderRadius: radii.pill,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs,
      }}>
      <Text variant="label" tone={map[tone].fg} style={{ letterSpacing: 0.6 }}>
        {label}
      </Text>
    </View>
  );
}
