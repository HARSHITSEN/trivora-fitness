export const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export type MealType = (typeof mealTypes)[number];
export const mealTypeLabel: Record<MealType, string> = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snacks' };

export type Macros = { calories: number; proteinG: number; carbsG: number; fatG: number };

export type MealEntry = Macros & { id: string; mealType: MealType; name: string; loggedAt: string };

export type NutritionDay = {
  date: string;
  /** Daily targets set by the member's trainer; null when none were set. */
  targets: Macros | null;
  targetsSetBy: string | null;
  entries: MealEntry[];
};

export type NewMealEntry = Macros & { date: string; mealType: MealType; name: string };
