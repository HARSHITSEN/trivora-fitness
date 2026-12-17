import type { PlannedSet } from './types';

export const weekdayShort = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const weekdayLong = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** 0 = Monday … 6 = Sunday. */
export const weekdayIndex = (d = new Date()) => (d.getDay() + 6) % 7;

export function formatWeight(kg: number | null): string {
  if (kg === null) return 'Bodyweight';
  return `${Number.isInteger(kg) ? kg : kg.toFixed(1)} kg`;
}

/** "4 × 8 · 50 kg" — collapses identical sets, otherwise shows the range. */
export function summariseSets(sets: PlannedSet[]): string {
  if (sets.length === 0) return 'No sets';
  const reps = [...new Set(sets.map((s) => s.reps))];
  const weights = [...new Set(sets.map((s) => s.weightKg))];
  const repText = reps.length === 1 ? `${sets.length} × ${reps[0]}` : `${sets.length} sets · ${Math.min(...reps)}–${Math.max(...reps)} reps`;
  const weightText = weights.length === 1 ? formatWeight(weights[0]) : 'varied weight';
  return `${repText} · ${weightText}`;
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
}

export function formatVolume(kg: number): string {
  return kg >= 1000 ? `${(kg / 1000).toFixed(1)} t` : `${Math.round(kg)} kg`;
}
