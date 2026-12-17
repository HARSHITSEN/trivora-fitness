import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Badge, Card, QrCode, Text } from '@/components/ui';
import { palette, useTheme } from '@/core/theme';
import { statusLabel, statusTone } from '@/features/membership/status';
import { formatDate } from '@/utils/date';

import type { MemberPass } from '../types';

function useSecondsUntil(iso: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return Math.max(0, Math.round((Date.parse(iso) - now) / 1000));
}

/** Digital QR pass. The token is short-lived and verified by the gym's scanner server-side. */
export function MemberPassCard({ pass }: { pass: MemberPass }) {
  const { spacing, radii } = useTheme();
  const seconds = useSecondsUntil(pass.expiresAt);
  const blocked = pass.membershipStatus === 'expired' || pass.membershipStatus === 'frozen';

  return (
    <Card style={{ alignItems: 'center', gap: spacing.lg }} padding="xl">
      <View style={{ alignItems: 'center', gap: spacing.xxs }}>
        <Text variant="heading">{pass.gymName}</Text>
        <Text variant="caption" tone="muted">
          {pass.branchName} · {pass.memberNumber}
        </Text>
      </View>
      <View style={{ padding: spacing.md, borderRadius: radii.lg, backgroundColor: palette.white, opacity: blocked ? 0.25 : 1 }}>
        <QrCode value={pass.token} size={208} color={palette.ink950} background={palette.white} accessibilityLabel="Your gym entry QR pass" />
      </View>
      <View style={{ alignItems: 'center', gap: spacing.xs }}>
        <Badge label={statusLabel[pass.membershipStatus]} tone={statusTone[pass.membershipStatus]} />
        {blocked ? (
          <Text variant="caption" tone="error" align="center">
            Check-in is unavailable while your membership is {pass.membershipStatus}.
          </Text>
        ) : (
          <Text variant="caption" tone="muted" align="center" accessibilityLiveRegion="polite">
            {pass.membershipValidUntil ? `Valid until ${formatDate(pass.membershipValidUntil)} · ` : ''}
            {seconds > 0 ? `Code refreshes in ${seconds}s` : 'Refreshing code…'}
          </Text>
        )}
      </View>
    </Card>
  );
}
