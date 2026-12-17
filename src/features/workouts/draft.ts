/**
 * Pure logic for an in-progress workout. Kept free of React and storage so it
 * can be unit tested and so the persisted shape stays plain JSON.
 */
import type { CompletedSet, WorkoutDetail, WorkoutExercise, WorkoutSessionInput } from './types';

export type SetLog = { reps: number; weightKg: number | null; done: boolean };

export type WorkoutDraft = {
  version: 1;
  clientSessionId: string;
  userId: string;
  workoutId: string;
  title: string;
  startedAt: string;
  exercises: WorkoutExercise[];
  currentExercise: number;
  /** Keyed by `${exerciseIndex}:${setIndex}`. */
  log: Record<string, SetLog>;
  /** Epoch ms when the current rest ends, so backgrounding the app can't break the timer. */
  restEndsAt: number | null;
  restTotalSeconds: number;
};

export const setKey = (exerciseIndex: number, setIndex: number) => `${exerciseIndex}:${setIndex}`;

function newClientId() {
  return `cs_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

export function createDraft(workout: WorkoutDetail, userId: string, now = new Date()): WorkoutDraft {
  const log: Record<string, SetLog> = {};
  workout.exercises.forEach((ex, ei) =>
    ex.sets.forEach((s, si) => {
      log[setKey(ei, si)] = { reps: s.reps, weightKg: s.weightKg, done: false };
    }),
  );
  return {
    version: 1,
    clientSessionId: newClientId(),
    userId,
    workoutId: workout.id,
    title: workout.title,
    startedAt: now.toISOString(),
    exercises: workout.exercises,
    currentExercise: 0,
    log,
    restEndsAt: null,
    restTotalSeconds: 0,
  };
}

export function updateSet(draft: WorkoutDraft, ei: number, si: number, patch: Partial<Omit<SetLog, 'done'>>): WorkoutDraft {
  const key = setKey(ei, si);
  const current = draft.log[key];
  if (!current) return draft;
  const reps = patch.reps !== undefined ? Math.max(0, Math.min(999, Math.round(patch.reps))) : current.reps;
  const weightKg = patch.weightKg !== undefined ? (patch.weightKg === null ? null : Math.max(0, Math.min(999, Math.round(patch.weightKg * 4) / 4))) : current.weightKg;
  return { ...draft, log: { ...draft.log, [key]: { ...current, reps, weightKg } } };
}

/** Marks a set done (starting its rest timer) or undoes it. */
export function toggleSet(draft: WorkoutDraft, ei: number, si: number, now = Date.now()): WorkoutDraft {
  const key = setKey(ei, si);
  const current = draft.log[key];
  if (!current) return draft;
  const done = !current.done;
  const rest = draft.exercises[ei]?.sets[si]?.restSeconds ?? 0;
  const isLastSetOfWorkout = done && completedCount({ ...draft, log: { ...draft.log, [key]: { ...current, done } } }) === totalSets(draft);
  return {
    ...draft,
    log: { ...draft.log, [key]: { ...current, done } },
    restEndsAt: done && rest > 0 && !isLastSetOfWorkout ? now + rest * 1000 : done ? null : draft.restEndsAt,
    restTotalSeconds: done && rest > 0 ? rest : draft.restTotalSeconds,
  };
}

export function extendRest(draft: WorkoutDraft, seconds: number, now = Date.now()): WorkoutDraft {
  if (draft.restEndsAt === null) return draft;
  const base = Math.max(draft.restEndsAt, now);
  return { ...draft, restEndsAt: base + seconds * 1000, restTotalSeconds: draft.restTotalSeconds + seconds };
}

export function skipRest(draft: WorkoutDraft): WorkoutDraft {
  return { ...draft, restEndsAt: null };
}

export function goToExercise(draft: WorkoutDraft, index: number): WorkoutDraft {
  const clamped = Math.max(0, Math.min(draft.exercises.length - 1, index));
  return { ...draft, currentExercise: clamped };
}

export function totalSets(draft: Pick<WorkoutDraft, 'log'>): number {
  return Object.keys(draft.log).length;
}

export function completedCount(draft: Pick<WorkoutDraft, 'log'>): number {
  return Object.values(draft.log).filter((s) => s.done).length;
}

export function exerciseDone(draft: WorkoutDraft, ei: number): boolean {
  const ex = draft.exercises[ei];
  return !!ex && ex.sets.every((_, si) => draft.log[setKey(ei, si)]?.done);
}

/** Total kg lifted across completed sets (bodyweight sets count as 0). */
export function volumeKg(draft: WorkoutDraft): number {
  return Object.values(draft.log).reduce((sum, s) => (s.done && s.weightKg ? sum + s.weightKg * s.reps : sum), 0);
}

export function toSessionInput(draft: WorkoutDraft, now = new Date()): WorkoutSessionInput {
  const sets: CompletedSet[] = [];
  draft.exercises.forEach((ex, ei) =>
    ex.sets.forEach((_, si) => {
      const s = draft.log[setKey(ei, si)];
      if (s?.done) sets.push({ exerciseId: ex.exerciseId, setIndex: si, reps: s.reps, weightKg: s.weightKg });
    }),
  );
  return { clientSessionId: draft.clientSessionId, workoutId: draft.workoutId, startedAt: draft.startedAt, completedAt: now.toISOString(), sets };
}

/** A persisted draft is only usable by the member who started it, and not forever. */
export function isDraftUsable(draft: WorkoutDraft | null, userId: string | undefined, now = Date.now()): draft is WorkoutDraft {
  if (!draft || draft.version !== 1 || !userId || draft.userId !== userId) return false;
  return now - Date.parse(draft.startedAt) < 24 * 3600_000;
}
