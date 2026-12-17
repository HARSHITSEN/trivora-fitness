import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ScrollView, View } from "react-native";

import { toast } from "@/components/feedback";
import { FormBanner, FormTextField } from "@/components/forms";
import { DetailLayout } from "@/components/layouts/DetailLayout";
import { Button, PressableScale, Text } from "@/components/ui";
import { useTheme } from "@/core/theme";
import { applyServerErrors } from "@/features/auth/applyServerErrors";
import { haptics } from "@/services/haptics";
import { addDays, toIsoDate } from "@/utils/date";

import { useAddMeasurement, useProgress } from "../hooks";
import {
  type MeasurementForm,
  measurementSchema,
  toMeasurement,
} from "../schemas";

export function AddMeasurementScreen() {
  const { colors, spacing, radii, layout } = useTheme();
  const progress = useProgress();
  const add = useAddMeasurement();
  const [formError, setFormError] = useState<string | null>(null);
  const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), -i));
  const knownHeight = progress.data?.heightCm ?? null;

  const { control, handleSubmit, setError } = useForm<MeasurementForm>({
    resolver: zodResolver(measurementSchema),
    defaultValues: {
      recordedOn: toIsoDate(days[0]),
      weightKg: "",
      bodyFatPct: "",
      waistCm: "",
      heightCm: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await add.mutateAsync(toMeasurement(values));
      toast.success("Measurement saved");
      router.back();
    } catch (e) {
      setFormError(
        applyServerErrors(e, setError, [
          "recordedOn",
          "weightKg",
          "bodyFatPct",
          "waistCm",
          "heightCm",
        ]),
      );
    }
  });

  return (
    <DetailLayout
      title="Add measurement"
      eyebrow="Progress"
      keyboardAware
      fallbackHref="/progress"
      footer={
        <Button
          label="Save Measurement"
          onPress={onSubmit}
          loading={add.isPending}
          testID="measurement-submit"
        />
      }
    >
      <Text variant="body" tone="muted">
        Record what you measured. Only weight is required. Use the same scale
        and time of day for a fair trend.
      </Text>
      <FormBanner message={formError} />
      <View style={{ gap: spacing.sm }}>
        <Text variant="label" tone="muted">
          Measured on
        </Text>
        <Controller
          control={control}
          name="recordedOn"
          render={({ field }) => (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -layout.screenPadding }}
              contentContainerStyle={{
                paddingHorizontal: layout.screenPadding,
                gap: spacing.xs,
              }}
              accessibilityRole="radiogroup"
            >
              {days.map((d, i) => {
                const key = toIsoDate(d);
                const sel = field.value === key;
                return (
                  <PressableScale
                    key={key}
                    accessibilityRole="radio"
                    aria-checked={sel}
                    accessibilityState={{ checked: sel, selected: sel }}
                    accessibilityLabel={
                      i === 0
                        ? "Today"
                        : d.toLocaleDateString(undefined, { dateStyle: "long" })
                    }
                    onPress={() => {
                      haptics.selection();
                      field.onChange(key);
                    }}
                    style={{
                      width: 64,
                      paddingVertical: spacing.sm,
                      alignItems: "center",
                      borderRadius: radii.md,
                      borderWidth: sel ? 1.5 : 1,
                      borderColor: sel ? colors.primary : colors.border,
                      backgroundColor: sel
                        ? colors.primarySoft
                        : colors.surface,
                    }}
                  >
                    <Text variant="caption" tone="muted">
                      {i === 0
                        ? "Today"
                        : d.toLocaleDateString(undefined, { weekday: "short" })}
                    </Text>
                    <Text variant="heading">{d.getDate()}</Text>
                  </PressableScale>
                );
              })}
            </ScrollView>
          )}
        />
      </View>
      <FormTextField
        control={control}
        name="weightKg"
        label="Weight (kg)"
        placeholder="e.g. 72.5"
        keyboardType="decimal-pad"
        maxLength={6}
        testID="measurement-weight"
      />
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <FormTextField
            control={control}
            name="bodyFatPct"
            label="Body fat (%)"
            placeholder="Optional"
            keyboardType="decimal-pad"
            maxLength={5}
          />
        </View>
        <View style={{ flex: 1 }}>
          <FormTextField
            control={control}
            name="waistCm"
            label="Waist (cm)"
            placeholder="Optional"
            keyboardType="decimal-pad"
            maxLength={6}
          />
        </View>
      </View>
      <FormTextField
        control={control}
        name="heightCm"
        label="Height (cm)"
        placeholder={
          knownHeight ? `${knownHeight} cm on file` : "Optional, used for BMI"
        }
        keyboardType="decimal-pad"
        maxLength={6}
      />
    </DetailLayout>
  );
}
