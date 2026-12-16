import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, type TextInputInstance, View } from 'react-native';

import { fontFamily, useTheme } from '@/core/theme';

import { Text } from './Text';

export type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: boolean;
  autoFocus?: boolean;
  onComplete?: (value: string) => void;
  testID?: string;
};

/**
 * One hidden TextInput drives the visible cells. This keeps native SMS
 * autofill (`oneTimeCode` / `sms-otp`) and paste working on both platforms.
 */
export function OtpInput({ value, onChange, length = 6, error, autoFocus, onComplete, testID }: OtpInputProps) {
  const { colors, radii, spacing } = useTheme();
  const inputRef = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);

  const handleChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, length);
    onChange(digits);
    if (digits.length === length) onComplete?.(digits);
  };

  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      accessibilityRole="none"
      style={[styles.row, { gap: spacing.xs }]}>
      {Array.from({ length }).map((_, i) => {
        const char = value[i] ?? '';
        const isActive = focused && (i === value.length || (i === length - 1 && value.length === length));
        return (
          <View
            key={i}
            importantForAccessibility="no-hide-descendants"
            style={[
              styles.cell,
              {
                borderRadius: radii.sm,
                backgroundColor: colors.surface,
                borderColor: error ? colors.error : isActive ? colors.primary : char ? colors.borderStrong : colors.border,
                borderWidth: isActive || error ? 1.5 : 1,
              },
            ]}>
            <Text variant="title" style={{ fontFamily: fontFamily.bold }}>
              {char}
            </Text>
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        testID={testID}
        value={value}
        onChangeText={handleChange}
        maxLength={length}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus={autoFocus}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel={`Verification code, ${length} digits`}
        accessibilityValue={{ text: value ? `${value.length} of ${length} digits entered` : 'empty' }}
        caretHidden
        style={styles.hiddenInput}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  cell: { flex: 1, aspectRatio: 0.86, maxWidth: 60, alignItems: 'center', justifyContent: 'center' },
  hiddenInput: { position: 'absolute', width: '100%', height: '100%', opacity: 0.011, color: 'transparent' },
});
