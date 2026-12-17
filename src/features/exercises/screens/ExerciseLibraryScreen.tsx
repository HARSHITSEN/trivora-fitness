import { router } from "expo-router";
import { Search, SearchX } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { EmptyState, ErrorState } from "@/components/feedback";
import { DetailLayout } from "@/components/layouts/DetailLayout";
import {
  Divider,
  PressableScale,
  Skeleton,
  Text,
  TextField,
} from "@/components/ui";
import { useTheme } from "@/core/theme";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { haptics } from "@/services/haptics";

import { ExerciseRow } from "../components/ExerciseRow";
import { useExercises } from "../hooks";
import { muscleGroupLabel, muscleGroups, type MuscleGroup } from "../types";

export function ExerciseLibraryScreen() {
  const { colors, spacing, radii, layout } = useTheme();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<MuscleGroup | null>(null);
  const search = useDebouncedValue(query, 300);
  const exercises = useExercises(search, group);

  const chips: { value: MuscleGroup | null; label: string }[] = [
    { value: null, label: "All" },
    ...muscleGroups.map((g) => ({ value: g, label: muscleGroupLabel[g] })),
  ];

  return (
    <DetailLayout
      title="Exercise library"
      eyebrow="Your gym"
      fallbackHref="/workout"
    >
      <View style={{ gap: spacing.md }}>
        <TextField
          label="Search exercises"
          placeholder="Name or equipment"
          leadingIcon={Search}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          testID="exercise-search"
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -layout.screenPadding }}
          contentContainerStyle={{
            paddingHorizontal: layout.screenPadding,
            gap: spacing.xs,
          }}
          accessibilityRole="radiogroup"
          accessibilityLabel="Muscle group"
        >
          {chips.map((c) => {
            const sel = c.value === group;
            return (
              <PressableScale
                key={c.label}
                accessibilityRole="radio"
                aria-checked={sel}
                accessibilityState={{ checked: sel, selected: sel }}
                accessibilityLabel={c.label}
                onPress={() => {
                  haptics.selection();
                  setGroup(c.value);
                }}
                style={{
                  minHeight: 36,
                  justifyContent: "center",
                  paddingHorizontal: spacing.md,
                  borderRadius: radii.pill,
                  borderWidth: 1,
                  borderColor: sel ? colors.primary : colors.border,
                  backgroundColor: sel ? colors.primarySoft : colors.surface,
                }}
              >
                <Text variant="caption" tone={sel ? "accent" : "default"}>
                  {c.label}
                </Text>
              </PressableScale>
            );
          })}
        </ScrollView>
      </View>

      {exercises.isPending ? (
        <View style={{ gap: spacing.md }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} height={56} radius={radii.md} />
          ))}
        </View>
      ) : exercises.isError ? (
        <ErrorState
          error={exercises.error}
          onRetry={() => exercises.refetch()}
        />
      ) : exercises.data.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No exercises found"
          message="Try another name, or clear the muscle-group filter."
          actionLabel="Clear filters"
          onAction={() => {
            setQuery("");
            setGroup(null);
          }}
        />
      ) : (
        <View
          accessibilityLabel={`${exercises.data.length} exercises`}
          style={{ opacity: exercises.isPlaceholderData ? 0.6 : 1 }}
        >
          <Text
            variant="caption"
            tone="muted"
            style={{ marginBottom: spacing.xs }}
          >
            {exercises.data.length}{" "}
            {exercises.data.length === 1 ? "exercise" : "exercises"}
          </Text>
          {exercises.data.map((e, i) => (
            <View key={e.id}>
              {i > 0 ? <Divider /> : null}
              <ExerciseRow
                exercise={e}
                onPress={() =>
                  router.push({
                    pathname: "/exercises/[exerciseId]",
                    params: { exerciseId: e.id },
                  })
                }
              />
            </View>
          ))}
        </View>
      )}
    </DetailLayout>
  );
}
