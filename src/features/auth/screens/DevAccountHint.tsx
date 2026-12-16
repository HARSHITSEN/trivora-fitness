import { Info } from 'lucide-react-native';
import { View } from 'react-native';

import { Text } from '@/components/ui';
import { env } from '@/core/config/env';
import { useTheme } from '@/core/theme';

/**
 * Visible ONLY when the development mock API is enabled, so QA can sign in.
 * Never rendered in production builds (`env.useMockApi` is forced false there).
 */
export function DevAccountHint({ otp = false }: { otp?: boolean }) {
  const { colors, spacing, radii } = useTheme();
  const source = env.isDev ? 'Development mock API' : 'Preview build with demo data';
  if (!env.useMockApi) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { MOCK_DEMO_ACCOUNT, MOCK_OTP_CODE } = require('@/core/mock/mockTransport') as typeof import('@/core/mock/mockTransport');
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: spacing.sm,
        padding: spacing.md,
        borderRadius: radii.md,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: colors.borderStrong,
      }}>
      <Info size={16} color={colors.textMuted} style={{ marginTop: 2 }} />
      <Text variant="caption" tone="muted" style={{ flex: 1 }}>
        {otp
          ? `${source}: use code ${MOCK_OTP_CODE}.`
          : `${source}: sign in with ${MOCK_DEMO_ACCOUNT.email} / ${MOCK_DEMO_ACCOUNT.password}.`}
      </Text>
    </View>
  );
}
