import { LinearGradient } from 'expo-linear-gradient';
import { ChevronRight } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { LogoMark } from '@/components/brand/Logo';
import { PressableScale, Text } from '@/components/ui';
import { palette, useTheme } from '@/core/theme';
import { formatDate } from '@/utils/date';

import { membershipProgress, statusLabel } from '../status';
import type { Membership } from '../types';

/**
 * The digital membership card. It is intentionally dark in both themes, like a
 * physical card, and uses only brand palette tokens.
 */
export function MembershipCard({
  membership,
  memberName,
  onPress,
  compact = false,
}: {
  membership: Membership;
  memberName: string;
  onPress?: () => void;
  compact?: boolean;
}) {
  const { radii, spacing } = useTheme();
  const { remainingDays, fractionRemaining } = membershipProgress(membership);
  const expired = membership.status === 'expired';
  const accent = membership.status === 'expiringSoon' ? palette.yellow400 : expired ? palette.red400 : palette.lime300;

  const content = (
    <LinearGradient
      colors={[palette.ink800, palette.ink950]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, { borderRadius: radii.lg, padding: spacing.lg, gap: compact ? spacing.md : spacing.lg }]}>
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 340 200" preserveAspectRatio="xMaxYMid slice" pointerEvents="none">
        <Circle cx={330} cy={20} r={110} stroke={palette.lime300} strokeOpacity={0.12} strokeWidth={18} fill="none" />
        <Circle cx={330} cy={20} r={70} stroke={palette.lime300} strokeOpacity={0.08} strokeWidth={1} fill="none" />
      </Svg>
      <View style={styles.row}>
        <View style={[styles.row, { gap: spacing.xs }]}>
          <LogoMark size={22} color={palette.lime300} />
          <Text variant="label" style={{ color: palette.chalk50, letterSpacing: 3 }}>
            Trivora Member
          </Text>
        </View>
        <View style={[styles.status, { borderColor: accent, borderRadius: radii.pill, paddingHorizontal: spacing.sm }]}>
          <Text variant="label" style={{ color: accent, letterSpacing: 0.6 }}>
            {statusLabel[membership.status]}
          </Text>
        </View>
      </View>

      <View style={{ gap: spacing.xxs }}>
        <Text variant={compact ? 'heading' : 'title'} style={{ color: palette.chalk50 }}>
          {membership.planName}
        </Text>
        <Text variant="caption" style={{ color: palette.sage400 }}>
          {membership.gymName} · {membership.branchName}
        </Text>
      </View>

      <View style={{ gap: spacing.xs }}>
        <View style={styles.row}>
          <Text variant="caption" style={{ color: palette.chalk50 }}>
            {expired ? 'Expired' : `${remainingDays} ${remainingDays === 1 ? 'day' : 'days'} left`}
          </Text>
          <Text variant="caption" style={{ color: palette.sage400 }}>
            {expired ? 'Ended' : 'Valid until'} {formatDate(membership.endDate)}
          </Text>
        </View>
        <View style={{ height: 4, borderRadius: 2, backgroundColor: palette.chalkTrack, overflow: 'hidden' }}>
          <View style={{ height: 4, width: `${fractionRemaining * 100}%`, backgroundColor: accent }} />
        </View>
      </View>

      {!compact ? (
        <View style={styles.row}>
          <View>
            <Text variant="label" style={{ color: palette.sage400 }}>
              Member
            </Text>
            <Text variant="bodyStrong" style={{ color: palette.chalk50 }}>
              {memberName}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text variant="label" style={{ color: palette.sage400 }}>
              Member no.
            </Text>
            <Text variant="bodyStrong" style={{ color: palette.chalk50 }}>
              {membership.memberNumber}
            </Text>
          </View>
        </View>
      ) : null}
      {onPress ? (
        <View style={[styles.row, { justifyContent: 'flex-start', gap: spacing.xxs }]}>
          <Text variant="caption" style={{ color: palette.lime300 }}>
            View membership
          </Text>
          <ChevronRight size={14} color={palette.lime300} />
        </View>
      ) : null}
    </LinearGradient>
  );

  const a11y = `${membership.planName} membership, ${statusLabel[membership.status]}, ${expired ? 'expired' : `${remainingDays} days left`}, valid until ${formatDate(membership.endDate, 'long')}`;
  return onPress ? (
    <PressableScale onPress={onPress} accessibilityLabel={a11y} accessibilityHint="Opens your membership" pressedScale={0.985}>
      {content}
    </PressableScale>
  ) : (
    <View accessible accessibilityLabel={a11y}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden', borderWidth: 1, borderColor: palette.limeHairline },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  status: { borderWidth: 1, paddingVertical: 3 },
});
