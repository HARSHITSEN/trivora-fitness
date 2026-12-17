import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { ScrollView, View } from "react-native";

import { toast } from "@/components/feedback";
import { FormBanner, FormTextField } from "@/components/forms";
import { DetailLayout } from "@/components/layouts/DetailLayout";
import {
  Button,
  PressableScale,
  SegmentedControl,
  Text,
} from "@/components/ui";
import { useTheme } from "@/core/theme";
import { applyServerErrors } from "@/features/auth/applyServerErrors";
import { haptics } from "@/services/haptics";
import { addDays, formatDate, toIsoDate } from "@/utils/date";

import { useMembershipOverview, useRequestFreeze } from "../hooks";
import { type FreezeForm, freezeSchema } from "../schemas";

const durations = [
  { value: "7", label: "7 days" },
  { value: "14", label: "14 days" },
  { value: "30", label: "30 days" },
];

export function FreezeMembershipScreen() {
  const { colors, spacing, radii, layout } = useTheme();
  const overview = useMembershipOverview();
  const freeze = useRequestFreeze();
  const [formError, setFormError] = useState<string | null>(null);
  const startOptions = Array.from({ length: 14 }, (_, i) =>
    addDays(new Date(), i + 1),
  );

  const { control, handleSubmit, setError } = useForm<FreezeForm>({
    resolver: zodResolver(freezeSchema),
    defaultValues: {
      startDate: toIsoDate(startOptions[0]),
      days: 7,
      reason: "",
    },
  });
  const days = useWatch({ control, name: "days" });
  const startDate = useWatch({ control, name: "startDate" });
  const remaining = overview.data?.freezePolicy.remainingDaysThisYear;

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await freeze.mutateAsync(freezeSchema.parse(values));
      toast.success("Freeze requested", "Your gym will confirm it shortly.");
      router.back();
    } catch (e) {
      setFormError(
        applyServerErrors(e, setError, ["startDate", "days", "reason"]),
      );
    }
  });

  return (
    <DetailLayout
      title="Freeze membership"
      eyebrow="Pause your plan"
      keyboardAware
      footer={
        <Button
          label="Request Freeze"
          onPress={onSubmit}
          loading={freeze.isPending}
          testID="freeze-submit"
        />
      }
    >
      <Text variant="body" tone="muted">
        While frozen you can’t check in, and your expiry date moves back by the
        frozen days once your gym approves.
        {remaining !== undefined
          ? ` You have ${remaining} freeze days left this year.`
          : ""}
      </Text>
      <FormBanner message={formError} />

      <View style={{ gap: spacing.sm }}>
        <Text variant="label" tone="muted">
          Starts on
        </Text>
        <Controller
          control={control}
          name="startDate"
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
              {startOptions.map((d) => {
                const key = toIsoDate(d);
                const sel = field.value === key;
                return (
                  <PressableScale
                    key={key}
                    accessibilityRole="radio"
                    aria-checked={sel}
                    accessibilityState={{ checked: sel, selected: sel }}
                    accessibilityLabel={formatDate(d, "long")}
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
                      {d.toLocaleDateString(undefined, { weekday: "short" })}
                    </Text>
                    <Text variant="heading">{d.getDate()}</Text>
                    <Text variant="caption" tone="muted">
                      {d.toLocaleDateString(undefined, { month: "short" })}
                    </Text>
                  </PressableScale>
                );
              })}
            </ScrollView>
          )}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text variant="label" tone="muted">
          Duration
        </Text>
        <Controller
          control={control}
          name="days"
          render={({ field }) => (
            <SegmentedControl
              accessibilityLabel="Freeze duration"
              options={durations}
              value={String(field.value)}
              onChange={(v) => field.onChange(Number(v))}
            />
          )}
        />
        <Text variant="caption" tone="muted">
          Back on {formatDate(addDays(startDate, days))}
        </Text>
      </View>

      <FormTextField
        control={control}
        name="reason"
        label="Reason"
        placeholder="e.g. Travelling for work"
        multiline
        maxLength={200}
        testID="freeze-reason"
      />
    </DetailLayout>
  );
}
