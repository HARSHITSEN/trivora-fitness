import type { Measurement } from './types';

/**
 * Body-mass index from a recorded weight and height. Returned only when both
 * were actually measured. It is a screening number, not a diagnosis, so the app
 * shows it without health categories.
 */
export function bmi(weightKg: number | null | undefined, heightCm: number | null | undefined): number | null {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm < 50) return null;
  const m = heightCm / 100;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}

/** Change between the first and last measurement within the list (null with fewer than two). */
export function weightChange(measurements: Measurement[]): number | null {
  if (measurements.length < 2) return null;
  const delta = measurements[measurements.length - 1].weightKg - measurements[0].weightKg;
  return Math.round(delta * 10) / 10;
}

export type ChartRange = '1m' | '3m' | '6m' | 'all';

export function withinRange(measurements: Measurement[], range: ChartRange, now = new Date()): Measurement[] {
  if (range === 'all') return measurements;
  const months = range === '1m' ? 1 : range === '3m' ? 3 : 6;
  const from = new Date(now.getFullYear(), now.getMonth() - months, now.getDate());
  return measurements.filter((m) => new Date(`${m.recordedOn}T00:00:00`) >= from);
}

export function formatSigned(n: number, unit: string): string {
  if (n === 0) return `0 ${unit}`;
  return `${n > 0 ? '+' : '−'}${Math.abs(n)} ${unit}`;
}
