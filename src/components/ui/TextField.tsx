import { type ComponentType, type Ref, useState } from 'react';
import { Pressable, StyleSheet, TextInput, type TextInputInstance, type TextInputProps, View } from 'react-native';
import { CircleAlert, Eye, EyeOff, type LucideProps } from 'lucide-react-native';

import { fontFamily, touchTarget, useTheme } from '@/core/theme';

import { Text } from './Text';

export type TextFieldProps = Omit<TextInputProps, 'style' | 'placeholderTextColor'> & {
  label: string;
  error?: string;
  hint?: string;
  leadingIcon?: ComponentType<LucideProps>;
  /** Renders a show/hide toggle and masks input. */
  secure?: boolean;
  ref?: Ref<TextInputInstance>;
};

export function TextField({
  label,
  error,
  hint,
  leadingIcon: Leading,
  secure = false,
  onFocus,
  onBlur,
  editable = true,
  ref,
  testID,
  ...inputProps
}: TextFieldProps) {
  const { colors, spacing, radii, typography } = useTheme();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const borderColor = error ? colors.error : focused ? colors.primary : colors.border;
  const iconColor = error ? colors.error : focused ? colors.text : colors.textMuted;

  return (
    <View style={{ gap: spacing.xs }}>
      <Text variant="caption" tone="muted" nativeID={testID ? `${testID}-label` : undefined}>
        {label}
      </Text>
      <View
        style={[
          styles.field,
          {
            borderColor,
            borderRadius: radii.md,
            backgroundColor: editable ? colors.surface : colors.elevated,
            paddingHorizontal: spacing.md,
            gap: spacing.sm,
            borderWidth: focused || error ? 1.5 : 1,
          },
        ]}>
        {Leading ? <Leading size={20} color={iconColor} strokeWidth={2} /> : null}
        <TextInput
          ref={ref}
          testID={testID}
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          aria-invalid={Boolean(error)}
          editable={editable}
          secureTextEntry={secure && !revealed}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          maxFontSizeMultiplier={1.4}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, typography.bodyLarge, { color: colors.text, fontFamily: fontFamily.medium }]}
          {...inputProps}
        />
        {secure ? (
          <Pressable
            onPress={() => setRevealed((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
            hitSlop={12}
            style={styles.toggle}>
            {revealed ? (
              <EyeOff size={20} color={colors.textMuted} strokeWidth={2} />
            ) : (
              <Eye size={20} color={colors.textMuted} strokeWidth={2} />
            )}
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View style={[styles.row, { gap: spacing.xxs + 2 }]} accessibilityLiveRegion="polite">
          <CircleAlert size={14} color={colors.error} strokeWidth={2.4} />
          <Text variant="caption" tone="error" style={styles.flex}>
            {error}
          </Text>
        </View>
      ) : hint ? (
        <Text variant="caption" tone="muted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', minHeight: 56 },
  input: { flex: 1, minHeight: touchTarget, paddingVertical: 0, outlineStyle: 'none' } as object,
  toggle: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
