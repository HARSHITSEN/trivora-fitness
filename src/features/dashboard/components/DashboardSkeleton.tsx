import { View } from 'react-native';

import { Skeleton } from '@/components/ui';
import { useTheme } from '@/core/theme';

export function DashboardSkeleton() {
  const { spacing, radii } = useTheme();
  return (
    <View style={{ gap: spacing.xl }} accessibilityLabel="Loading your dashboard" accessible>
      <Skeleton height={196} radius={radii.lg} />
      <Skeleton height={180} radius={radii.lg} />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Skeleton height={76} radius={radii.md} style={{ flex: 1 }} width={undefined} />
        <Skeleton height={76} radius={radii.md} style={{ flex: 1 }} width={undefined} />
        <Skeleton height={76} radius={radii.md} style={{ flex: 1 }} width={undefined} />
      </View>
      <Skeleton height={200} radius={radii.lg} />
    </View>
  );
}
