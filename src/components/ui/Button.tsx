import { type ComponentType } from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import type { LucideProps } from 'lucide-react-native';

import { type Theme, touchTarget, useTheme } from '@/core/theme';
import { haptics } from '@/services/haptics';

import { PressableScale } from './PressableScale';
import { Text, type TextTone } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'lg';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leadingIcon?: ComponentType<LucideProps>;
  trailingIcon?: ComponentType<LucideProps>;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

function variantStyles(theme: Theme, variant: ButtonVariant): { container: ViewStyle; tone: TextTone; spinner: string } {
  const { colors } = theme;
  switch (variant) {
    case 'primary':
      return { container: { backgroundColor: colors.primary }, tone: 'onPrimary', spinner: colors.onPrimary };
    case 'secondary':
      return {
        container: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong },
        tone: 'default',
        spinner: colors.text,
      };
    case 'danger':
      return { container: { backgroundColor: colors.errorSoft }, tone: 'error', spinner: colors.error };
    case 'ghost':
    default:
      return { container: { backgroundColor: 'transparent' }, tone: 'accent', spinner: colors.textAccent };
  }
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  loading = false,
  disabled = false,
  fullWidth = true,
  leadingIcon: Leading,
  trailingIcon: Trailing,
  accessibilityHint,
  style,
  testID,
}: ButtonProps) {
  const theme = useTheme();
  const v = variantStyles(theme, variant);
  const inactive = disabled || loading;
  const iconColor = theme.colors[v.tone === 'onPrimary' ? 'onPrimary' : v.tone === 'error' ? 'error' : v.tone === 'accent' ? 'textAccent' : 'text'];

  return (
    <PressableScale
      testID={testID}
      onPress={() => {
        haptics.light();
        onPress();
      }}
      disabled={inactive}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={[
        styles.base,
        {
          minHeight: size === 'lg' ? 56 : touchTarget,
          paddingHorizontal: size === 'lg' ? theme.spacing.xl : theme.spacing.lg,
          borderRadius: theme.radii.md,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          opacity: disabled && !loading ? 0.45 : 1,
        },
        v.container,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={v.spinner} />
      ) : (
        <View style={[styles.row, { gap: theme.spacing.xs }]}>
          {Leading ? <Leading size={20} color={iconColor} strokeWidth={2.2} /> : null}
          <Text variant="button" tone={v.tone}>
            {label}
          </Text>
          {Trailing ? <Trailing size={20} color={iconColor} strokeWidth={2.2} /> : null}
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
});
