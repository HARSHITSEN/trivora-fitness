/**
 * Dev/preview mock for Phase 4: workouts, exercise library, nutrition and progress.
 * Registered into memberRoutes; never bundled into production behaviour because
 * the mock transport is only used when explicitly enabled.
 */
import type { TransportResponse } from '@/core/api/types';

import { exerciseById, mockExercises, mockPlanMeta, mockWorkouts, type MockWorkout, todayMockWorkout, weekdayIndex } from './fitnessData';
import { json, mockId, problem } from './http';
import { type MemberState, registerMockRoutes } from './memberRoutes';

const DAY = 86_400_000;
const midnight = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

type Session = { id: string; clientSessionId: string; workoutId: string; title: string; startedAt: string; completedAt: string; durationMinutes: number; completedSets: number; totalSets: number; volumeKg: number };
type Entry = { id: string; mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'; name: string; calories: number; proteinG: number; carbsG: number; fatG: number; loggedAt: string };
type Measurement = { id: string; recordedOn: string; weightKg: number; bodyFatPct: number | null; waistCm: number | null; recordedBy: 'member' | 'trainer' };
type Fitness = { planStart: Date; sessions: Session[]; nutrition: Map<string, Entry[]>; measurements: Measurement[]; heightCm: number | null };

const totalSetsOf = (w: MockWorkout) => w.exercises.reduce((n, e) => n + e.sets.length, 0);
const plannedVolume = (w: MockWorkout) => w.exercises.reduce((v, e) => v + e.sets.reduce((s, x) => s + (x.weightKg ?? 0) * x.reps, 0), 0);

function fitnessOf(state: MemberState): Fitness {
  const existing = state.extra.fitness as Fitness | undefined;
  if (existing) return existing;
  const today = midnight();
  const planStart = new Date(today.getTime() - 37 * DAY);
  const sessions: Session[] = [];
  for (const v of state.visits) {
    const day = new Date(v.checkedInAt);
    if (day < planStart) continue;
    const w = mockWorkouts.find((x) => x.dayOfWeek === weekdayIndex(day));
    if (!w) continue;
    const started = new Date(day.getTime() + 5 * 60_000);
    sessions.push({ id: mockId('ses'), clientSessionId: mockId('cs'), workoutId: w.id, title: w.title, startedAt: started.toISOString(), completedAt: new Date(started.getTime() + w.estimatedMinutes * 60_000).toISOString(), durationMinutes: w.estimatedMinutes, completedSets: totalSetsOf(w), totalSets: totalSetsOf(w), volumeKg: plannedVolume(w) });
  }
  // Measurements a trainer recorded fortnightly (demo data only).
  const weights = [82.4, 81.9, 81.6, 80.8, 80.5, 79.9, 79.6];
  const measurements: Measurement[] = weights.map((w, i) => ({
    id: mockId('msr'),
    recordedOn: iso(new Date(today.getTime() - (weights.length - 1 - i) * 14 * DAY - 2 * DAY)),
    weightKg: w,
    bodyFatPct: Math.round((21.2 - i * 0.3) * 10) / 10,
    waistCm: Math.round((88 - i * 0.6) * 10) / 10,
    recordedBy: 'trainer',
  }));
  const nutrition = new Map<string, Entry[]>();
  const at = (h: number) => new Date(today.getTime() + h * 3600_000).toISOString();
  nutrition.set(iso(today), [
    { id: mockId('meal'), mealType: 'breakfast', name: 'Oats with banana and whey', calories: 520, proteinG: 38, carbsG: 72, fatG: 9, loggedAt: at(8) },
    { id: mockId('meal'), mealType: 'lunch', name: 'Chicken rice bowl', calories: 680, proteinG: 45, carbsG: 82, fatG: 16, loggedAt: at(13) },
  ]);
  const f: Fitness = { planStart, sessions, nutrition, measurements, heightCm: 176 };
  state.extra.fitness = f;
  return f;
}

function workoutSummary(w: MockWorkout, f: Fitness) {
  const last = f.sessions.filter((s) => s.workoutId === w.id).sort((a, b) => b.completedAt.localeCompare(a.completedAt))[0];
  return { id: w.id, title: w.title, category: w.category, exerciseCount: w.exercises.length, estimatedMinutes: w.estimatedMinutes, dayOfWeek: w.dayOfWeek, lastCompletedAt: last?.completedAt ?? null };
}

function workoutDetail(w: MockWorkout, f: Fitness) {
  return {
    ...workoutSummary(w, f),
    description: w.description,
    trainerName: mockPlanMeta.trainerName,
    exercises: w.exercises.map((e, i) => {
      const meta = exerciseById(e.exerciseId);
      return { id: `${w.id}_${i}`, exerciseId: e.exerciseId, name: meta?.name ?? e.exerciseId, muscleGroup: meta?.muscleGroup ?? 'fullBody', equipment: meta?.equipment ?? '', notes: e.notes, sets: e.sets };
    }),
  };
}

const isNum = (v: unknown, min: number, max: number) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;

function handle(route: string, query: URLSearchParams, body: Record<string, unknown>, state: MemberState): TransportResponse | null {
  const f = fitnessOf(state);
  const today = midnight();

  if (route === 'GET /exercises') {
    const search = (query.get('search') ?? '').toLowerCase();
    const group = query.get('muscleGroup');
    const list = mockExercises
      .filter((e) => (!group || e.muscleGroup === group) && (!search || e.name.toLowerCase().includes(search) || e.equipment.toLowerCase().includes(search)))
      .map(({ id, name, muscleGroup, equipment, level, thumbnailUrl }) => ({ id, name, muscleGroup, equipment, level, thumbnailUrl }));
    return json(200, list);
  }
  const exMatch = /^GET \/exercises\/([^/]+)$/.exec(route);
  if (exMatch) {
    const e = exerciseById(decodeURIComponent(exMatch[1]));
    return e ? json(200, e) : problem(404, 'That exercise isn’t in your gym’s library.', 'exercises.not_found');
  }

  switch (route) {
    case 'GET /members/me/workout-plan': {
      const week = Math.floor((today.getTime() - f.planStart.getTime()) / (7 * DAY)) + 1;
      return json(200, {
        plan: {
          ...mockPlanMeta,
          startDate: iso(f.planStart),
          weekNumber: Math.min(week, mockPlanMeta.totalWeeks),
          workouts: mockWorkouts.map((w) => workoutSummary(w, f)),
          todayWorkoutId: todayMockWorkout()?.id ?? null,
        },
      });
    }
    case 'GET /members/me/workout-sessions': {
      const limit = Math.min(50, Number(query.get('limit') ?? 20) || 20);
      return json(200, [...f.sessions].sort((a, b) => b.completedAt.localeCompare(a.completedAt)).slice(0, limit).map(({ clientSessionId: _c, ...s }) => s));
    }
    case 'POST /members/me/workout-sessions': {
      const w = mockWorkouts.find((x) => x.id === body.workoutId);
      if (!w) return problem(404, 'This workout is no longer in your plan.', 'workouts.not_found');
      const sets = Array.isArray(body.sets) ? (body.sets as Record<string, unknown>[]) : [];
      if (sets.length === 0) return problem(400, 'Log at least one set before finishing.', 'workouts.empty_session');
      if (!sets.every((s) => isNum(s.reps, 0, 999) && (s.weightKg === null || isNum(s.weightKg, 0, 999)))) {
        return problem(400, 'Some sets have invalid reps or weight.', 'workouts.invalid_sets');
      }
      const clientSessionId = String(body.clientSessionId ?? '');
      const dup = f.sessions.find((s) => s.clientSessionId === clientSessionId);
      if (dup) return json(200, dup);
      const startedAt = String(body.startedAt);
      const completedAt = String(body.completedAt);
      const minutes = Math.max(1, Math.round((Date.parse(completedAt) - Date.parse(startedAt)) / 60_000) || 1);
      const session: Session = {
        id: mockId('ses'),
        clientSessionId,
        workoutId: w.id,
        title: w.title,
        startedAt,
        completedAt,
        durationMinutes: minutes,
        completedSets: sets.length,
        totalSets: totalSetsOf(w),
        volumeKg: Math.round(sets.reduce((v, s) => v + ((s.weightKg as number | null) ?? 0) * (s.reps as number), 0)),
      };
      f.sessions.push(session);
      const { clientSessionId: _c, ...out } = session;
      return json(201, out);
    }
    case 'POST /members/me/nutrition/entries': {
      const date = String(body.date ?? '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return problem(400, 'Choose a day.', 'nutrition.invalid');
      const name = String(body.name ?? '').trim();
      if (name.length < 2) return problem(400, 'What did you eat?', 'nutrition.invalid', { Name: ['What did you eat?'] });
      if (!isNum(body.calories, 0, 5000)) return problem(400, 'Calories look wrong.', 'nutrition.invalid', { Calories: ['Enter calories between 0 and 5,000.'] });
      const entry: Entry = {
        id: mockId('meal'),
        mealType: (['breakfast', 'lunch', 'dinner', 'snack'] as const).find((m) => m === body.mealType) ?? 'snack',
        name,
        calories: body.calories as number,
        proteinG: Number(body.proteinG) || 0,
        carbsG: Number(body.carbsG) || 0,
        fatG: Number(body.fatG) || 0,
        loggedAt: new Date().toISOString(),
      };
      f.nutrition.set(date, [...(f.nutrition.get(date) ?? []), entry]);
      return json(201, entry);
    }
    case 'GET /members/me/progress': {
      const weeks = Array.from({ length: 8 }, (_, i) => {
        const start = new Date(today.getTime() - (weekdayIndex(today) + (7 - i) * 7) * DAY);
        const end = new Date(start.getTime() + 7 * DAY);
        return { weekStart: iso(start), count: f.sessions.filter((s) => Date.parse(s.completedAt) >= start.getTime() && Date.parse(s.completedAt) < end.getTime()).length };
      });
      const prs = new Map<string, { exerciseId: string; exerciseName: string; weightKg: number; reps: number; achievedOn: string }>();
      for (const s of f.sessions) {
        const w = mockWorkouts.find((x) => x.id === s.workoutId);
        w?.exercises.forEach((e) => {
          const top = e.sets[0];
          if (!top?.weightKg) return;
          const prev = prs.get(e.exerciseId);
          if (!prev || top.weightKg > prev.weightKg) {
            prs.set(e.exerciseId, { exerciseId: e.exerciseId, exerciseName: exerciseById(e.exerciseId)?.name ?? e.exerciseId, weightKg: top.weightKg, reps: top.reps, achievedOn: s.completedAt.slice(0, 10) });
          }
        });
      }
      return json(200, {
        heightCm: f.heightCm,
        measurements: [...f.measurements].sort((a, b) => a.recordedOn.localeCompare(b.recordedOn)),
        weeklyWorkouts: weeks,
        personalRecords: [...prs.values()].sort((a, b) => b.weightKg - a.weightKg).slice(0, 4),
        workoutsCompleted: f.sessions.length,
      });
    }
    case 'POST /members/me/progress/measurements': {
      const errors: Record<string, string[]> = {};
      if (!isNum(body.weightKg, 25, 300)) errors.WeightKg = ['Weight must be between 25 and 300 kg.'];
      if (body.bodyFatPct !== null && body.bodyFatPct !== undefined && !isNum(body.bodyFatPct, 2, 70)) errors.BodyFatPct = ['Body fat must be between 2 and 70%.'];
      const recordedOn = String(body.recordedOn ?? '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(recordedOn) || new Date(`${recordedOn}T00:00:00`) > today) errors.RecordedOn = ['Choose today or an earlier day.'];
      if (Object.keys(errors).length) return problem(400, 'Check the highlighted fields.', 'progress.invalid', errors);
      if (isNum(body.heightCm, 100, 250)) f.heightCm = body.heightCm as number;
      const m: Measurement = {
        id: mockId('msr'),
        recordedOn,
        weightKg: body.weightKg as number,
        bodyFatPct: (body.bodyFatPct as number | null) ?? null,
        waistCm: (body.waistCm as number | null) ?? null,
        recordedBy: 'member',
      };
      f.measurements = [...f.measurements.filter((x) => x.recordedOn !== recordedOn), m];
      return json(201, m);
    }
  }

  const wo = /^GET \/members\/me\/workouts\/([^/]+)$/.exec(route);
  if (wo) {
    const w = mockWorkouts.find((x) => x.id === decodeURIComponent(wo[1]));
    return w ? json(200, workoutDetail(w, f)) : problem(404, 'This workout is no longer in your plan.', 'workouts.not_found');
  }
  const day = /^GET \/members\/me\/nutrition\/days\/(\d{4}-\d{2}-\d{2})$/.exec(route);
  if (day) {
    return json(200, {
      date: day[1],
      targets: { calories: 2400, proteinG: 160, carbsG: 260, fatG: 70 },
      targetsSetBy: mockPlanMeta.trainerName,
      entries: f.nutrition.get(day[1]) ?? [],
    });
  }
  const del = /^DELETE \/members\/me\/nutrition\/entries\/([^/]+)$/.exec(route);
  if (del) {
    for (const [k, list] of f.nutrition) {
      if (list.some((e) => e.id === del[1])) {
        f.nutrition.set(k, list.filter((e) => e.id !== del[1]));
        return json(204);
      }
    }
    return problem(404, 'That entry was already removed.', 'nutrition.not_found');
  }
  return null;
}

registerMockRoutes((route, req, body, _user, state) => handle(route, new URLSearchParams(req.url.split('?')[1] ?? ''), body, state));

/** Exercise library routes are not under /members/me, so the transport calls this directly. */
export function handleLibraryRoute(route: string, query: URLSearchParams, state: MemberState | null): TransportResponse | null {
  if (!route.startsWith('GET /exercises')) return null;
  if (!state) return problem(403, 'Connect to a gym first.', 'gyms.no_membership');
  return handle(route, query, {}, state);
}
