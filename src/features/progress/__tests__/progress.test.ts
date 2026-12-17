import { nearestIndex, niceDomain } from '@/components/charts/scale';

import { bmi, formatSigned, weightChange, withinRange } from '../metrics';
import { measurementSchema, toMeasurement } from '../schemas';
import type { Measurement } from '../types';

const m = (recordedOn: string, weightKg: number): Measurement => ({ id: recordedOn, recordedOn, weightKg, bodyFatPct: null, waistCm: null, recordedBy: 'member' });

describe('progress metrics', () => {
  it('computes BMI only from real height and weight', () => {
    expect(bmi(70, 175)).toBe(22.9);
    expect(bmi(70, null)).toBeNull();
    expect(bmi(null, 175)).toBeNull();
  });

  it('computes weight change over a range', () => {
    const list = [m('2026-09-01', 82), m('2026-11-20', 80.5), m('2026-12-10', 79.6)];
    expect(weightChange(list)).toBe(-2.4);
    expect(weightChange([list[0]])).toBeNull();
    expect(withinRange(list, '1m', new Date(2026, 11, 17)).map((x) => x.recordedOn)).toEqual(['2026-11-20', '2026-12-10']);
    expect(formatSigned(-2.4, 'kg')).toBe('−2.4 kg');
  });

  it('validates the measurement form', () => {
    const ok = measurementSchema.safeParse({ recordedOn: '2026-12-17', weightKg: '72.5', bodyFatPct: '', waistCm: '', heightCm: '' });
    expect(ok.success).toBe(true);
    if (ok.success) expect(toMeasurement(ok.data)).toEqual({ recordedOn: '2026-12-17', weightKg: 72.5, bodyFatPct: null, waistCm: null, heightCm: null });
    expect(measurementSchema.safeParse({ recordedOn: '2026-12-17', weightKg: '', bodyFatPct: '', waistCm: '', heightCm: '' }).success).toBe(false);
    expect(measurementSchema.safeParse({ recordedOn: '2026-12-17', weightKg: '72', bodyFatPct: '90', waistCm: '', heightCm: '' }).success).toBe(false);
  });
});

describe('chart scales', () => {
  it('produces round ticks around the data', () => {
    const { min, max, ticks } = niceDomain([79.6, 82.4]);
    expect(min).toBeLessThanOrEqual(79.6);
    expect(max).toBeGreaterThanOrEqual(82.4);
    expect(ticks[0]).toBe(min);
    expect(ticks[ticks.length - 1]).toBe(max);
  });
  it('finds the nearest point', () => {
    expect(nearestIndex([0, 50, 100], 60)).toBe(1);
  });
});
