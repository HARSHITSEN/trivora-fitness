import { router } from 'expo-router';
import { ChevronLeft, ChevronRight, Plus, Trash2, Utensils } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ErrorState, toast } from '@/components/feedback';
import { DetailLayout } from '@/components/layouts/DetailLayout';
import { Button, Card, Divider, IconButton, ProgressRing, SectionHeader, Skeleton, Text } from '@/components/ui';
import { getErrorMessage } from '@/core/errors/AppError';
import { touchTarget, useTheme } from '@/core/theme';
import { addDays, formatDate, toIsoDate } from '@/utils/date';

import { MacroBar } from '../components/MacroBar';
import { useDeleteMealEntry, useNutritionDay } from '../hooks';
import { groupByMeal, sumMacros, zeroMacros } from '../totals';
import { mealTypeLabel, mealTypes } from '../types';

export function NutritionScreen() {
  const { colors, spacing, radii } = useTheme();
  const todayKey = toIsoDate(new Date());
  const [date, setDate] = useState(todayKey);
  const day = useNutritionDay(date);
  const remove = useDeleteMealEntry(date);
  const isToday = date === todayKey;

  const t = day.data ? sumMacros(day.data.entries) : zeroMacros;
  const targets = day.data?.targets ?? null;
  const groups = groupByMeal(day.data?.entries ?? []);
  const shift = (n: number) => setDate(toIsoDate(addDays(`${date}T12:00:00`, n)));

  return (
    <DetailLayout
      title="Nutrition"
      eyebrow="Food log"
      fallbackHref="/workout"
      refreshing={day.isRefetching}
      onRefresh={() => day.refetch()}
      footer={<Button label="Log a Meal" leadingIcon={Plus} onPress={() => router.push({ pathname: '/nutrition/add', params: { date } })} testID="nutrition-add" />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <IconButton icon={ChevronLeft} accessibilityLabel="Previous day" onPress={() => shift(-1)} />
        <Text variant="subheading" accessibilityLiveRegion="polite">
          {isToday ? 'Today' : formatDate(`${date}T12:00:00`, 'medium')}
        </Text>
        {isToday ? <View style={{ width: touchTarget }} /> : <IconButton icon={ChevronRight} accessibilityLabel="Next day" onPress={() => shift(1)} />}
      </View>

      {day.isPending ? (
        <View style={{ gap: spacing.lg }}>
          <Skeleton height={180} radius={radii.lg} />
          <Skeleton height={220} radius={radii.lg} />
        </View>
      ) : day.isError ? (
        <ErrorState error={day.error} onRetry={() => day.refetch()} />
      ) : (
        <>
          <Card style={{ gap: spacing.lg }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
              <ProgressRing
                progress={targets ? Math.min(1, t.calories / targets.calories) : 0}
                size={104}
                strokeWidth={9}
                accessibilityLabel={targets ? `${t.calories} of ${targets.calories} calories` : `${t.calories} calories`}>
                <Text variant="heading" style={{ fontVariant: ['tabular-nums'] }}>
                  {t.calories}
                </Text>
                <Text variant="caption" tone="muted">
                  kcal
                </Text>
              </ProgressRing>
              <View style={{ flex: 1, gap: spacing.xxs }}>
                {targets ? (
                  <>
                    <Text variant="bodyStrong">
                      {Math.max(0, targets.calories - t.calories)} kcal left
                    </Text>
                    <Text variant="caption" tone="muted">
                      Target {targets.calories} kcal{day.data.targetsSetBy ? ` · set by ${day.data.targetsSetBy}` : ''}
                    </Text>
                  </>
                ) : (
                  <>
                    <Text variant="bodyStrong">No targets yet</Text>
                    <Text variant="caption" tone="muted">
                      Your trainer can set daily calorie and macro targets for you.
                    </Text>
                  </>
                )}
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <MacroBar label="Protein" value={t.proteinG} target={targets?.proteinG ?? null} />
              <MacroBar label="Carbs" value={t.carbsG} target={targets?.carbsG ?? null} />
              <MacroBar label="Fat" value={t.fatG} target={targets?.fatG ?? null} />
            </View>
          </Card>

          {day.data.entries.length === 0 ? (
            <Card tone="outline" style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing['2xl'] }}>
              <Utensils size={28} color={colors.textMuted} />
              <Text variant="bodyStrong">Nothing logged {isToday ? 'yet today' : 'this day'}</Text>
              <Text variant="caption" tone="muted" align="center">
                Log meals as you eat them to see your totals here.
              </Text>
            </Card>
          ) : (
            mealTypes
              .filter((m) => groups[m].length > 0)
              .map((m) => (
                <View key={m}>
                  <SectionHeader title={mealTypeLabel[m]} />
                  <Card padding="md">
                    {groups[m].map((e, i) => (
                      <View key={e.id}>
                        {i > 0 ? <Divider /> : null}
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs }}>
                          <View style={{ flex: 1, gap: 2 }}>
                            <Text variant="bodyStrong" numberOfLines={2}>
                              {e.name}
                            </Text>
                            <Text variant="caption" tone="muted">
                              {e.calories} kcal · P {e.proteinG}g · C {e.carbsG}g · F {e.fatG}g
                            </Text>
                          </View>
                          <IconButton
                            icon={Trash2}
                            variant="plain"
                            accessibilityLabel={`Remove ${e.name}`}
                            onPress={() =>
                              remove.mutate(e.id, {
                                onSuccess: () => toast.info('Entry removed'),
                                onError: (err) => toast.error('Couldn’t remove entry', getErrorMessage(err)),
                              })
                            }
                          />
                        </View>
                      </View>
                    ))}
                  </Card>
                </View>
              ))
          )}
        </>
      )}
    </DetailLayout>
  );
}
