import { z } from 'zod';

import type { NewMeasurement } from './types';

const decimal = (label: string, min: number, max: number, optional: boolean) =>
  z
    .string()
    .trim()
    .refine(
      (v) => (optional && v === '') || (/^\d{1,3}(\.\d{1,2})?$/.test(v) && Number(v) >= min && Number(v) <= max),
      `${label} must be between ${min} and ${max}.`,
    );

/** Form schema: inputs stay strings; convert with `toMeasurement`. */
export const measurementSchema = z.object({
  recordedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a day.'),
  weightKg: z.string().trim().min(1, 'Enter your weight.').pipe(decimal('Weight', 25, 300, false)),
  bodyFatPct: decimal('Body fat', 2, 70, true),
  waistCm: decimal('Waist', 40, 200, true),
  heightCm: decimal('Height', 100, 250, true),
});
export type MeasurementForm = z.infer<typeof measurementSchema>;

const opt = (v: string) => (v.trim() === '' ? null : Number(v));

export function toMeasurement(v: MeasurementForm): NewMeasurement {
  return { recordedOn: v.recordedOn, weightKg: Number(v.weightKg), bodyFatPct: opt(v.bodyFatPct), waistCm: opt(v.waistCm), heightCm: opt(v.heightCm) };
}
