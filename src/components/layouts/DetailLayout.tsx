import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { type PropsWithChildren, type ReactNode } from 'react';
import { View } from 'react-native';

import { IconButton } from '@/components/ui/IconButton';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/core/theme';

import { Screen } from './Screen';

export type DetailLayoutProps = PropsWithChildren<{
  title: string;
  eyebrow?: string;
  trailing?: ReactNode;
  footer?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  keyboardAware?: boolean;
  /** Where to go when there is no screen to go back to. */
  fallbackHref?: Parameters<typeof router.replace>[0];
}>;

/** Layout for pushed, in-app screens: back button, editorial title, content. */
export function DetailLayout({ title, eyebrow, trailing, footer, refreshing, onRefresh, keyboardAware, fallbackHref = '/', children }: DetailLayoutProps) {
  const { spacing, layout, colors } = useTheme();
  return (
    <Screen
      keyboardAware={keyboardAware}
      refreshing={refreshing}
      onRefresh={onRefresh}
      contentStyle={{ paddingBottom: spacing['2xl'] }}
      footer={
        footer ? (
          <View
            style={{
              paddingHorizontal: layout.screenPadding,
              paddingTop: spacing.md,
              paddingBottom: spacing.xs,
              borderTopWidth: 1,
              borderTopColor: colors.border,
              backgroundColor: colors.background,
              width: '100%',
              maxWidth: layout.maxContentWidth,
              alignSelf: 'center',
            }}>
            {footer}
          </View>
        ) : undefined
      }>
      <View style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xs }}>
        <IconButton icon={ArrowLeft} accessibilityLabel="Go back" onPress={() => (router.canGoBack() ? router.back() : router.replace(fallbackHref))} />
        {trailing}
      </View>
      <View style={{ marginTop: spacing.md, marginBottom: spacing.xl, gap: spacing.xxs }}>
        {eyebrow ? (
          <Text variant="label" tone="muted">
            {eyebrow}
          </Text>
        ) : null}
        <Text variant="title">{title}</Text>
      </View>
      <View style={{ gap: spacing.xl }}>{children}</View>
    </Screen>
  );
}
