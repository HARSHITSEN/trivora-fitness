import { mealEntrySchema, toMealEntry } from '../schemas';
import { groupByMeal, sumMacros, targetFraction } from '../totals';
import type { MealEntry } from '../types';

const e = (mealType: MealEntry['mealType'], calories: number): MealEntry => ({ id: `${mealType}${calories}`, mealType, name: 'x', calories, proteinG: 10, carbsG: 20, fatG: 5, loggedAt: '' });

describe('nutrition totals', () => {
  it('sums and groups entries', () => {
    const list = [e('breakfast', 400), e('lunch', 600), e('lunch', 100)];
    expect(sumMacros(list)).toEqual({ calories: 1100, proteinG: 30, carbsG: 60, fatG: 15 });
    expect(groupByMeal(list).lunch).toHaveLength(2);
    expect(groupByMeal(list).dinner).toHaveLength(0);
  });
  it('clamps target fractions and handles missing targets', () => {
    expect(targetFraction(3000, 2400)).toBe(1);
    expect(targetFraction(1200, 2400)).toBe(0.5);
    expect(targetFraction(100, null)).toBeNull();
  });
});

describe('meal entry form', () => {
  const base = { mealType: 'lunch' as const, name: 'Paneer wrap', calories: '520', proteinG: '24', carbsG: '', fatG: '18.5' };
  it('accepts valid input and converts blanks to 0', () => {
    const r = mealEntrySchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) expect(toMealEntry(r.data)).toEqual({ mealType: 'lunch', name: 'Paneer wrap', calories: 520, proteinG: 24, carbsG: 0, fatG: 18.5 });
  });
  it('rejects bad calories and names', () => {
    expect(mealEntrySchema.safeParse({ ...base, calories: 'abc' }).success).toBe(false);
    expect(mealEntrySchema.safeParse({ ...base, calories: '9000' }).success).toBe(false);
    expect(mealEntrySchema.safeParse({ ...base, name: 'x' }).success).toBe(false);
  });
});
