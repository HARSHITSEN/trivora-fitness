import { router, useLocalSearchParams } from "expo-router";
import { CalendarCheck } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { ErrorState, toast } from "@/components/feedback";
import { FormBanner } from "@/components/forms";
import { DetailLayout } from "@/components/layouts/DetailLayout";
import {
  Avatar,
  Button,
  Card,
  PressableScale,
  SectionHeader,
  Skeleton,
  Text,
  TextField,
} from "@/components/ui";
import { getErrorMessage } from "@/core/errors/AppError";
import { useTheme } from "@/core/theme";
import { haptics } from "@/services/haptics";
import { addDays, formatDateTime, formatTime, toIsoDate } from "@/utils/date";

import { sessionPriceText } from "../components/TrainerCard";
import { useAvailability, useBookAppointment, useTrainer } from "../hooks";

export function TrainerDetailScreen() {
  const { trainerId = "" } = useLocalSearchParams<{ trainerId: string }>();
  const { colors, spacing, radii, layout } = useTheme();
  const trainer = useTrainer(trainerId);
  const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));
  const [date, setDate] = useState(toIsoDate(days[0]));
  const [slot, setSlot] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const slots = useAvailability(trainerId, date);
  const book = useBookAppointment();

  const onBook = async () => {
    if (!slot) return;
    setError(null);
    try {
      await book.mutateAsync({ trainerId, startsAt: slot, note: note.trim() });
      haptics.success();
      toast.success("Session booked", formatDateTime(slot));
      router.replace("/appointments");
    } catch (e) {
      haptics.error();
      setError(getErrorMessage(e));
      setSlot(null);
    }
  };

  const t = trainer.data;
  return (
    <DetailLayout
      title={t?.name ?? "Trainer"}
      eyebrow={t?.headline ?? "Trainer"}
      keyboardAware
      fallbackHref="/trainers"
      footer={
        t ? (
          <Button
            label={slot ? `Book ${formatTime(slot)}` : "Choose a time"}
            leadingIcon={CalendarCheck}
            disabled={!slot}
            loading={book.isPending}
            onPress={onBook}
            testID="book-session"
          />
        ) : undefined
      }
    >
      {trainer.isPending ? (
        <Skeleton height={180} radius={radii.lg} />
      ) : trainer.isError ? (
        <ErrorState error={trainer.error} onRetry={() => trainer.refetch()} />
      ) : (
        <>
          <Card style={{ gap: spacing.md }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
              }}
            >
              <Avatar
                name={trainer.data.name}
                uri={trainer.data.avatarUrl}
                size={64}
              />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="bodyStrong">
                  {trainer.data.specialties.join(" · ")}
                </Text>
                <Text variant="caption" tone="muted">
                  {trainer.data.experienceYears} years coaching ·{" "}
                  {trainer.data.sessionMinutes} min sessions
                </Text>
                <Text variant="caption" tone="accent">
                  {sessionPriceText(trainer.data)}
                </Text>
              </View>
            </View>
            <Text variant="body">{trainer.data.bio}</Text>
          </Card>

          <View style={{ gap: spacing.sm }}>
            <SectionHeader title="Pick a day" />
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
                const sel = key === date;
                return (
                  <PressableScale
                    key={key}
                    accessibilityRole="radio"
                    aria-checked={sel}
                    accessibilityState={{ checked: sel, selected: sel }}
                    accessibilityLabel={
                      i === 0
                        ? "Today"
                        : d.toLocaleDateString(undefined, { dateStyle: "full" })
                    }
                    onPress={() => {
                      haptics.selection();
                      setDate(key);
                      setSlot(null);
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
          </View>

          <View style={{ gap: spacing.sm }}>
            <SectionHeader title="Available times" />
            <FormBanner message={error} />
            {slots.isPending ? (
              <Skeleton height={104} radius={radii.md} />
            ) : slots.isError ? (
              <ErrorState error={slots.error} onRetry={() => slots.refetch()} />
            ) : slots.data.every((s) => !s.available) ? (
              <Text variant="body" tone="muted">
                No free times this day. Try another day.
              </Text>
            ) : (
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: spacing.xs,
                }}
                accessibilityRole="radiogroup"
                accessibilityLabel="Times"
              >
                {slots.data.map((s) => {
                  const sel = s.startsAt === slot;
                  return (
                    <PressableScale
                      key={s.startsAt}
                      disabled={!s.available}
                      accessibilityRole="radio"
                      aria-checked={sel}
                      accessibilityState={{
                        checked: sel,
                        selected: sel,
                        disabled: !s.available,
                      }}
                      accessibilityLabel={`${formatTime(s.startsAt)}${s.available ? "" : ", unavailable"}`}
                      onPress={() => {
                        haptics.selection();
                        setSlot(s.startsAt);
                      }}
                      style={{
                        width: "31.5%",
                        minHeight: 48,
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: radii.md,
                        borderWidth: sel ? 1.5 : 1,
                        borderColor: sel ? colors.primary : colors.border,
                        backgroundColor: sel
                          ? colors.primarySoft
                          : s.available
                            ? colors.surface
                            : colors.background,
                        opacity: s.available ? 1 : 0.45,
                      }}
                    >
                      <Text
                        variant="bodyStrong"
                        tone={sel ? "accent" : "default"}
                        style={{
                          textDecorationLine: s.available
                            ? "none"
                            : "line-through",
                        }}
                      >
                        {formatTime(s.startsAt)}
                      </Text>
                    </PressableScale>
                  );
                })}
              </View>
            )}
          </View>

          {trainer.data.sessionPriceMinor !== null ? (
            <Text variant="caption" tone="muted">
              {sessionPriceText(trainer.data)}. Your gym adds it to your next
              invoice after the session; nothing is charged when you book.
            </Text>
          ) : null}
          <TextField
            label="Note for your trainer (optional)"
            placeholder="e.g. Want to work on squat depth"
            value={note}
            onChangeText={setNote}
            maxLength={200}
            multiline
            testID="booking-note"
          />
        </>
      )}
    </DetailLayout>
  );
}
