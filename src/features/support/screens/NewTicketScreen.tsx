import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";

import { toast } from "@/components/feedback";
import { FormBanner, FormTextField } from "@/components/forms";
import { DetailLayout } from "@/components/layouts/DetailLayout";
import { Button, PressableScale, Text } from "@/components/ui";
import { useTheme } from "@/core/theme";
import { applyServerErrors } from "@/features/auth/applyServerErrors";
import { haptics } from "@/services/haptics";

import { useCreateTicket } from "../hooks";
import { type TicketForm, ticketSchema } from "../schemas";
import { ticketCategories, ticketCategoryLabel } from "../types";

export function NewTicketScreen() {
  const { colors, spacing, radii } = useTheme();
  const create = useCreateTicket();
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit, setError } = useForm<TicketForm>({
    resolver: zodResolver(ticketSchema),
    defaultValues: { category: "membership", subject: "", message: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const t = await create.mutateAsync(values);
      toast.success(
        "Request sent",
        `Reference ${t.number}. Your gym will reply here.`,
      );
      router.back();
    } catch (e) {
      setFormError(applyServerErrors(e, setError, ["subject", "message"]));
    }
  });

  return (
    <DetailLayout
      title="New request"
      eyebrow="Support"
      keyboardAware
      fallbackHref="/support"
      footer={
        <Button
          label="Send Request"
          onPress={onSubmit}
          loading={create.isPending}
          testID="ticket-submit"
        />
      }
    >
      <FormBanner message={formError} />
      <View style={{ gap: spacing.sm }}>
        <Text variant="label" tone="muted">
          Topic
        </Text>
        <Controller
          control={control}
          name="category"
          render={({ field }) => (
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: spacing.xs,
              }}
              accessibilityRole="radiogroup"
              accessibilityLabel="Topic"
            >
              {ticketCategories.map((c) => {
                const sel = field.value === c;
                return (
                  <PressableScale
                    key={c}
                    accessibilityRole="radio"
                    aria-checked={sel}
                    accessibilityState={{ checked: sel, selected: sel }}
                    accessibilityLabel={ticketCategoryLabel[c]}
                    onPress={() => {
                      haptics.selection();
                      field.onChange(c);
                    }}
                    style={{
                      minHeight: 40,
                      justifyContent: "center",
                      paddingHorizontal: spacing.md,
                      borderRadius: radii.pill,
                      borderWidth: 1,
                      borderColor: sel ? colors.primary : colors.border,
                      backgroundColor: sel
                        ? colors.primarySoft
                        : colors.surface,
                    }}
                  >
                    <Text variant="caption" tone={sel ? "accent" : "default"}>
                      {ticketCategoryLabel[c]}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>
          )}
        />
      </View>
      <FormTextField
        control={control}
        name="subject"
        label="Subject"
        placeholder="e.g. Locker key not working"
        maxLength={80}
        testID="ticket-subject"
      />
      <FormTextField
        control={control}
        name="message"
        label="Details"
        placeholder="What happened, and when?"
        multiline
        maxLength={1000}
        testID="ticket-message"
      />
      <Text variant="caption" tone="muted">
        Don’t include card numbers or passwords. Your gym’s team reads these
        requests.
      </Text>
    </DetailLayout>
  );
}
