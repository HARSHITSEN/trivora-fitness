import { type ComponentType } from 'react';
import { type StyleProp, View, type ViewStyle } from 'react-native';
import type { LucideProps } from 'lucide-react-native';

import { touchTarget, useTheme } from '@/core/theme';
import { haptics } from '@/services/haptics';

import { PressableScale } from './PressableScale';

export type IconButtonProps = {
  icon: ComponentType<LucideProps>;
  /** Required: icon-only controls must be labelled for screen readers. */
  accessibilityLabel: string;
  onPress: () => void;
  variant?: 'surface' | 'plain';
  badge?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function IconButton({ icon: Icon, accessibilityLabel, onPress, variant = 'surface', badge, style, testID }: IconButtonProps) {
  const { colors, radii } = useTheme();
  return (
    <PressableScale
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      hitSlop={4}
      onPress={() => {
        haptics.selection();
        onPress();
      }}
      style={[
        {
          width: touchTarget,
          height: touchTarget,
          borderRadius: radii.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: variant === 'surface' ? colors.surface : 'transparent',
          borderWidth: variant === 'surface' ? 1 : 0,
          borderColor: colors.border,
        },
        style,
      ]}>
      <Icon size={22} color={colors.text} strokeWidth={2} />
      {badge ? (
        <View
          style={{
            position: 'absolute',
            top: 11,
            right: 12,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.primary,
            borderWidth: 1.5,
            borderColor: colors.surface,
          }}
        />
      ) : null}
    </PressableScale>
  );
}
