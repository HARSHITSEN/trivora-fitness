import { type PropsWithChildren, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/core/theme';

export type ScreenProps = PropsWithChildren<{
  /** Scrollable content (default). Set false for fixed layouts. */
  scroll?: boolean;
  /** Wraps content in a KeyboardAvoidingView for forms. */
  keyboardAware?: boolean;
  edges?: Edge[];
  header?: ReactNode;
  footer?: ReactNode;
  padded?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
}>;

/**
 * Standard screen shell: safe areas on both platforms, consistent gutters,
 * max content width on tablets/web, optional keyboard avoidance and pull-to-refresh.
 */
export function Screen({
  children,
  scroll = true,
  keyboardAware = false,
  edges = ['top', 'bottom'],
  header,
  footer,
  padded = true,
  refreshing,
  onRefresh,
  contentStyle,
}: ScreenProps) {
  const { colors, layout } = useTheme();
  const inner: ViewStyle = {
    paddingHorizontal: padded ? layout.screenPadding : 0,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  };

  const body = scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.grow, inner, contentStyle]}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={Boolean(refreshing)} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
        ) : undefined
      }>
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.grow, inner, contentStyle]}>{children}</View>
  );

  return (
    <SafeAreaView edges={edges} style={[styles.flex, { backgroundColor: colors.background }]}>
      {header}
      {keyboardAware ? (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {body}
          {footer}
        </KeyboardAvoidingView>
      ) : (
        <>
          {body}
          {footer}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
});
