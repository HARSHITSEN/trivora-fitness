import { View } from "react-native";

import { fontFamily, touchTarget, useTheme } from "@/core/theme";
import { haptics } from "@/services/haptics";

import { PressableScale } from "./PressableScale";
import { Text } from "./Text";

export type SegmentOption<T extends string> = { value: T; label: string };

export type SegmentedControlProps<T extends string> = {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const { colors, radii, spacing } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: "row",
        backgroundColor: colors.surface,
        borderRadius: radii.md,
        padding: spacing.xxs,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <PressableScale
            key={option.value}
            accessibilityRole="radio"
            aria-checked={selected}
            accessibilityState={{ checked: selected, selected }}
            accessibilityLabel={option.label}
            pressedScale={0.98}
            onPress={() => {
              if (!selected) {
                haptics.selection();
                onChange(option.value);
              }
            }}
            style={{
              flex: 1,
              minHeight: touchTarget - 8,
              borderRadius: radii.sm,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: selected ? colors.elevated : "transparent",
            }}
          >
            <Text
              variant="caption"
              tone={selected ? "default" : "muted"}
              style={{
                fontFamily: selected ? fontFamily.bold : fontFamily.medium,
              }}
            >
              {option.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}
