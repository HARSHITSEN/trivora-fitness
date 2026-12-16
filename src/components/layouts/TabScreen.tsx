import { type PropsWithChildren, type ReactNode } from 'react';
import { View } from 'react-native';

import { useTabBarInset } from '@/components/navigation/TabBar';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/core/theme';

import { Screen } from './Screen';

export type TabScreenProps = PropsWithChildren<{
  eyebrow?: string;
  title: string;
  trailing?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
}>;

/** Layout for top-level tab screens: editorial header and floating-tab-bar clearance. */
export function TabScreen({ eyebrow, title, trailing, refreshing, onRefresh, children }: TabScreenProps) {
  const { spacing } = useTheme();
  const bottomInset = useTabBarInset();
  return (
    <Screen edges={['top']} refreshing={refreshing} onRefresh={onRefresh} contentStyle={{ paddingBottom: bottomInset }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingTop: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md }}>
        <View style={{ flex: 1, gap: spacing.xxs }}>
          {eyebrow ? (
            <Text variant="label" tone="muted">
              {eyebrow}
            </Text>
          ) : null}
          <Text variant="title">{title}</Text>
        </View>
        {trailing}
      </View>
      <View style={{ gap: spacing.xl }}>{children}</View>
    </Screen>
  );
}
