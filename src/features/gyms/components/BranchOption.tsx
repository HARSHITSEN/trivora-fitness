import { Check, Clock, MapPin } from "lucide-react-native";
import { View } from "react-native";

import { PressableScale, Text } from "@/components/ui";
import { useTheme } from "@/core/theme";
import { haptics } from "@/services/haptics";

import type { Branch } from "../types";

export function BranchOption({
  branch,
  selected,
  disabled,
  onSelect,
}: {
  branch: Branch;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) {
  const { colors, spacing, radii } = useTheme();
  return (
    <PressableScale
      accessibilityRole="radio"
      aria-checked={selected}
      accessibilityState={{ checked: selected, selected, disabled }}
      accessibilityLabel={`${branch.name}, ${branch.address}, open ${branch.openingHours}`}
      disabled={disabled}
      pressedScale={0.985}
      onPress={() => {
        haptics.selection();
        onSelect();
      }}
      style={{
        flexDirection: "row",
        gap: spacing.md,
        padding: spacing.md,
        borderRadius: radii.md,
        borderWidth: selected ? 1.5 : 1,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.primarySoft : colors.surface,
        opacity: disabled && !selected ? 0.5 : 1,
      }}
    >
      <View style={{ flex: 1, gap: spacing.xxs }}>
        <Text variant="bodyStrong">{branch.name}</Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xxs + 2,
          }}
        >
          <MapPin size={14} color={colors.textMuted} />
          <Text variant="caption" tone="muted" style={{ flex: 1 }}>
            {branch.address}, {branch.city}
          </Text>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xxs + 2,
          }}
        >
          <Clock size={14} color={colors.textMuted} />
          <Text variant="caption" tone="muted">
            {branch.openingHours}
          </Text>
        </View>
      </View>
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 12,
          borderWidth: 1.5,
          borderColor: selected ? colors.primary : colors.borderStrong,
          backgroundColor: selected ? colors.primary : "transparent",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {selected ? (
          <Check size={14} color={colors.onPrimary} strokeWidth={3} />
        ) : null}
      </View>
    </PressableScale>
  );
}
