import type { Macros, MealEntry, MealType } from './types';

export const zeroMacros: Macros = { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };

export function sumMacros(entries: Macros[]): Macros {
  return entries.reduce(
    (t, e) => ({ calories: t.calories + e.calories, proteinG: t.proteinG + e.proteinG, carbsG: t.carbsG + e.carbsG, fatG: t.fatG + e.fatG }),
    zeroMacros,
  );
}

export function groupByMeal(entries: MealEntry[]): Record<MealType, MealEntry[]> {
  const groups: Record<MealType, MealEntry[]> = { breakfast: [], lunch: [], dinner: [], snack: [] };
  for (const e of entries) groups[e.mealType].push(e);
  return groups;
}

/** Fraction of a target reached, clamped to 0–1 for progress bars (null when no target). */
export function targetFraction(value: number, target: number | undefined | null): number | null {
  if (!target || target <= 0) return null;
  return Math.max(0, Math.min(1, value / target));
}
