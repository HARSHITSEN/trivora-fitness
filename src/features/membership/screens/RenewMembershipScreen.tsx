import { router } from "expo-router";
import { Check, ReceiptText } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

import { ErrorState, StateView } from "@/components/feedback";
import { FormBanner } from "@/components/forms";
import { DetailLayout } from "@/components/layouts/DetailLayout";
import { Badge, Button, PressableScale, Skeleton, Text } from "@/components/ui";
import { getErrorMessage } from "@/core/errors";
import { useTheme } from "@/core/theme";
import { haptics } from "@/services/haptics";
import { formatMoney } from "@/utils/date";

import { useMembershipPlans, useRenewMembership } from "../hooks";
import type { RenewalResult } from "../types";

export function RenewMembershipScreen() {
  const { colors, spacing, radii } = useTheme();
  const plans = useMembershipPlans();
  const renew = useRenewMembership();
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RenewalResult | null>(null);

  if (result) {
    return (
      <DetailLayout title="Renewal created" eyebrow="Membership">
        <StateView
          icon={ReceiptText}
          title={`Invoice ${result.invoiceNumber}`}
          message={`${formatMoney(result.amountMinor, result.currency)} is due. Pay online or at the front desk; your new plan starts when your current one ends.`}
        />
        <Button
          label="View Invoice"
          onPress={() =>
            router.replace({
              pathname: "/payments/[invoiceId]",
              params: { invoiceId: result.invoiceId },
            })
          }
          testID="renew-view-invoice"
        />
        <Button
          label="Back to Membership"
          variant="secondary"
          onPress={() => router.back()}
        />
      </DetailLayout>
    );
  }

  const onConfirm = async () => {
    if (!selected) return;
    setError(null);
    try {
      setResult(await renew.mutateAsync(selected));
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <DetailLayout
      title="Renew membership"
      eyebrow="Choose a plan"
      footer={
        <Button
          label="Confirm Renewal"
          onPress={onConfirm}
          disabled={!selected}
          loading={renew.isPending}
          testID="renew-confirm"
        />
      }
    >
      <FormBanner message={error} />
      {plans.isPending ? (
        <View style={{ gap: spacing.sm }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={120} radius={radii.md} />
          ))}
        </View>
      ) : plans.isError ? (
        <ErrorState error={plans.error} onRetry={() => plans.refetch()} />
      ) : (
        <View
          style={{ gap: spacing.sm }}
          accessibilityRole="radiogroup"
          accessibilityLabel="Membership plans"
        >
          {plans.data.map((p) => {
            const isSel = selected === p.id;
            return (
              <PressableScale
                key={p.id}
                accessibilityRole="radio"
                aria-checked={isSel}
                accessibilityState={{ checked: isSel, selected: isSel }}
                accessibilityLabel={`${p.name}, ${p.durationDays} days, ${formatMoney(p.priceMinor, p.currency)}`}
                onPress={() => {
                  haptics.selection();
                  setSelected(p.id);
                }}
                pressedScale={0.985}
                style={{
                  padding: spacing.lg,
                  gap: spacing.sm,
                  borderRadius: radii.lg,
                  borderWidth: isSel ? 1.5 : 1,
                  borderColor: isSel ? colors.primary : colors.border,
                  backgroundColor: isSel ? colors.primarySoft : colors.surface,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text variant="subheading">{p.name}</Text>
                  {p.isPopular ? (
                    <Badge label="Popular" tone="primary" />
                  ) : null}
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "baseline",
                    gap: spacing.xs,
                  }}
                >
                  <Text variant="stat">
                    {formatMoney(p.priceMinor, p.currency)}
                  </Text>
                  <Text variant="caption" tone="muted">
                    / {p.durationDays} days
                  </Text>
                </View>
                <View style={{ gap: spacing.xxs }}>
                  {p.perks.map((perk) => (
                    <View
                      key={perk}
                      style={{
                        flexDirection: "row",
                        gap: spacing.xs,
                        alignItems: "center",
                      }}
                    >
                      <Check size={14} color={colors.success} strokeWidth={3} />
                      <Text variant="caption">{perk}</Text>
                    </View>
                  ))}
                </View>
              </PressableScale>
            );
          })}
        </View>
      )}
    </DetailLayout>
  );
}
