import { z } from 'zod';

import { type MealType, mealTypes } from './types';

const grams = (label: string) => z.string().trim().refine((v) => v === '' || (/^\d{1,3}(\.\d)?$/.test(v) && Number(v) <= 999), `${label} must be a number up to 999.`);

/** Form schema: inputs stay strings so React Hook Form's types line up; convert with `toMealEntry`. */
export const mealEntrySchema = z.object({
  mealType: z.enum(mealTypes),
  name: z.string().trim().min(2, 'What did you eat?').max(80, 'Keep it under 80 characters.'),
  calories: z
    .string()
    .trim()
    .regex(/^\d{1,4}$/, 'Enter calories as a whole number.')
    .refine((v) => Number(v) <= 5000, 'That’s more than 5,000 kcal. Split it into separate entries.'),
  proteinG: grams('Protein'),
  carbsG: grams('Carbs'),
  fatG: grams('Fat'),
});
export type MealEntryForm = z.infer<typeof mealEntrySchema>;

const num = (v: string) => (v.trim() === '' ? 0 : Number(v));

export function toMealEntry(v: MealEntryForm): { mealType: MealType; name: string; calories: number; proteinG: number; carbsG: number; fatG: number } {
  return { mealType: v.mealType, name: v.name.trim(), calories: num(v.calories), proteinG: num(v.proteinG), carbsG: num(v.carbsG), fatG: num(v.fatG) };
}
