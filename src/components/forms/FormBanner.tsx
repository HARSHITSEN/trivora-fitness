import { CircleAlert, CircleCheck } from 'lucide-react-native';
import { View } from 'react-native';

import { useTheme } from '@/core/theme';
import { Text } from '@/components/ui/Text';

/** Form-level feedback (e.g. invalid credentials) announced to screen readers. */
export function FormBanner({ message, tone = 'error' }: { message: string | null; tone?: 'error' | 'success' }) {
  const { colors, spacing, radii } = useTheme();
  if (!message) return null;
  const Icon = tone === 'error' ? CircleAlert : CircleCheck;
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      style={{
        flexDirection: 'row',
        gap: spacing.sm,
        alignItems: 'flex-start',
        padding: spacing.md,
        borderRadius: radii.md,
        backgroundColor: tone === 'error' ? colors.errorSoft : colors.successSoft,
      }}>
      <Icon size={18} color={tone === 'error' ? colors.error : colors.success} strokeWidth={2.2} style={{ marginTop: 2 }} />
      <Text variant="body" style={{ flex: 1 }}>
        {message}
      </Text>
    </View>
  );
}
