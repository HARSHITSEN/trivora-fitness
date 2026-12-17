import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { type PropsWithChildren, type ReactNode } from 'react';
import { View } from 'react-native';

import { useTheme } from '@/core/theme';
import { IconButton } from '@/components/ui/IconButton';
import { Text } from '@/components/ui/Text';

import { Screen } from './Screen';

export type AuthLayoutProps = PropsWithChildren<{
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  footer?: ReactNode;
  showBack?: boolean;
  onBack?: () => void;
  /** Optional trailing control in the top bar (e.g. Sign out). */
  headerRight?: ReactNode;
}>;

/** Shared editorial layout for every authentication step. */
export function AuthLayout({ eyebrow, title, subtitle, footer, showBack = true, onBack, headerRight, children }: AuthLayoutProps) {
  const { spacing } = useTheme();
  return (
    <Screen keyboardAware contentStyle={{ paddingBottom: spacing.xl }}>
      <View style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xs }}>
        {showBack ? (
          <IconButton
            icon={ArrowLeft}
            accessibilityLabel="Go back"
            onPress={() => (onBack ? onBack() : router.canGoBack() ? router.back() : router.replace('/welcome'))}
          />
        ) : (
          <View />
        )}
        {headerRight}
      </View>
      <View style={{ marginTop: spacing.lg, gap: spacing.xs }}>
        {eyebrow ? (
          <Text variant="label" tone="accent">
            {eyebrow}
          </Text>
        ) : null}
        <Text variant="display">{title}</Text>
        {subtitle ? (
          typeof subtitle === 'string' ? (
            <Text variant="bodyLarge" tone="muted">
              {subtitle}
            </Text>
          ) : (
            subtitle
          )
        ) : null}
      </View>
      <View style={{ marginTop: spacing['2xl'], gap: spacing.lg }}>{children}</View>
      <View style={{ flex: 1, minHeight: spacing.xl }} />
      {footer ? <View style={{ gap: spacing.md, paddingTop: spacing.md }}>{footer}</View> : null}
    </Screen>
  );
}
