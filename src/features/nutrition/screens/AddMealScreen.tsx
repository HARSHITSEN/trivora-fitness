import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { toast } from '@/components/feedback';
import { FormBanner, FormTextField } from '@/components/forms';
import { DetailLayout } from '@/components/layouts/DetailLayout';
import { Button, SegmentedControl, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { applyServerErrors } from '@/features/auth/applyServerErrors';
import { formatDate, toIsoDate } from '@/utils/date';

import { useAddMealEntry } from '../hooks';
import { type MealEntryForm, mealEntrySchema, toMealEntry } from '../schemas';
import { mealTypeLabel, mealTypes, type MealType } from '../types';

function defaultMeal(): MealType {
  const h = new Date().getHours();
  if (h < 11) return 'breakfast';
  if (h < 16) return 'lunch';
  if (h < 21) return 'dinner';
  return 'snack';
}

export function AddMealScreen() {
  const params = useLocalSearchParams<{ date?: string }>();
  const date = params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : toIsoDate(new Date());
  const { spacing } = useTheme();
  const add = useAddMealEntry();
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit, setError } = useForm<MealEntryForm>({
    resolver: zodResolver(mealEntrySchema),
    defaultValues: { mealType: defaultMeal(), name: '', calories: '', proteinG: '', carbsG: '', fatG: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await add.mutateAsync({ date, ...toMealEntry(values) });
      toast.success('Meal logged');
      router.back();
    } catch (e) {
      setFormError(applyServerErrors(e, setError, ['name', 'calories', 'proteinG', 'carbsG', 'fatG']));
    }
  });

  return (
    <DetailLayout title="Log a meal" eyebrow={formatDate(`${date}T12:00:00`, 'medium')} keyboardAware fallbackHref="/nutrition" footer={<Button label="Save Meal" onPress={onSubmit} loading={add.isPending} testID="meal-submit" />}>
      <FormBanner message={formError} />
      <View style={{ gap: spacing.sm }}>
        <Text variant="label" tone="muted">
          Meal
        </Text>
        <Controller
          control={control}
          name="mealType"
          render={({ field }) => (
            <SegmentedControl accessibilityLabel="Meal" options={mealTypes.map((m) => ({ value: m, label: mealTypeLabel[m] }))} value={field.value} onChange={field.onChange} />
          )}
        />
      </View>
      <FormTextField control={control} name="name" label="What did you eat?" placeholder="e.g. Paneer wrap" maxLength={80} testID="meal-name" />
      <FormTextField control={control} name="calories" label="Calories (kcal)" placeholder="0" keyboardType="number-pad" maxLength={4} testID="meal-calories" />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <FormTextField control={control} name="proteinG" label="Protein (g)" placeholder="0" keyboardType="decimal-pad" maxLength={5} />
        </View>
        <View style={{ flex: 1 }}>
          <FormTextField control={control} name="carbsG" label="Carbs (g)" placeholder="0" keyboardType="decimal-pad" maxLength={5} />
        </View>
        <View style={{ flex: 1 }}>
          <FormTextField control={control} name="fatG" label="Fat (g)" placeholder="0" keyboardType="decimal-pad" maxLength={5} />
        </View>
      </View>
      <Text variant="caption" tone="muted">
        Check the label or your trainer’s meal plan for values. Leave macros blank if you don’t know them.
      </Text>
    </DetailLayout>
  );
}
