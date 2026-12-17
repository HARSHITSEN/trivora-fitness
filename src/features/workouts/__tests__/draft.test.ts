import * as d from '../draft';
import { formatClock, summariseSets } from '../format';
import type { WorkoutDetail } from '../types';

const workout: WorkoutDetail = {
  id: 'wo_1',
  title: 'Test',
  category: 'Strength',
  exerciseCount: 2,
  estimatedMinutes: 30,
  dayOfWeek: 0,
  lastCompletedAt: null,
  description: null,
  trainerName: null,
  exercises: [
    { id: 'a', exerciseId: 'ex_a', name: 'A', muscleGroup: 'chest', equipment: 'Barbell', notes: null, sets: [{ reps: 8, weightKg: 50, restSeconds: 90 }, { reps: 8, weightKg: 50, restSeconds: 90 }] },
    { id: 'b', exerciseId: 'ex_b', name: 'B', muscleGroup: 'core', equipment: 'Bodyweight', notes: null, sets: [{ reps: 12, weightKg: null, restSeconds: 45 }] },
  ],
};

describe('workout draft', () => {
  const start = new Date('2026-12-17T07:00:00Z');
  const base = d.createDraft(workout, 'usr_1', start);

  it('prefills every set from the plan', () => {
    expect(d.totalSets(base)).toBe(3);
    expect(base.log['0:1']).toEqual({ reps: 8, weightKg: 50, done: false });
  });

  it('starts a rest timer when a set is done and clears it on undo', () => {
    const now = start.getTime() + 60_000;
    const done = d.toggleSet(base, 0, 0, now);
    expect(done.log['0:0'].done).toBe(true);
    expect(done.restEndsAt).toBe(now + 90_000);
    expect(d.extendRest(done, 15, now).restEndsAt).toBe(now + 105_000);
    expect(d.skipRest(done).restEndsAt).toBeNull();
    const undone = d.toggleSet(done, 0, 0, now);
    expect(undone.log['0:0'].done).toBe(false);
  });

  it('does not start a rest after the final set', () => {
    let x = d.toggleSet(base, 0, 0, 1);
    x = d.toggleSet(x, 0, 1, 2);
    x = d.toggleSet(x, 1, 0, 3);
    expect(d.completedCount(x)).toBe(3);
    expect(x.restEndsAt).toBeNull();
  });

  it('clamps edits and computes volume from completed sets only', () => {
    let x = d.updateSet(base, 0, 0, { reps: -3, weightKg: 52.6 });
    expect(x.log['0:0']).toMatchObject({ reps: 0, weightKg: 52.5 });
    x = d.updateSet(x, 0, 0, { reps: 10 });
    x = d.toggleSet(x, 0, 0, 1);
    x = d.toggleSet(x, 1, 0, 2);
    expect(d.volumeKg(x)).toBe(525);
    const input = d.toSessionInput(x, new Date('2026-12-17T08:00:00Z'));
    expect(input.sets).toEqual([
      { exerciseId: 'ex_a', setIndex: 0, reps: 10, weightKg: 52.5 },
      { exerciseId: 'ex_b', setIndex: 0, reps: 12, weightKg: null },
    ]);
    expect(input.clientSessionId).toBe(base.clientSessionId);
  });

  it('keeps navigation in bounds', () => {
    expect(d.goToExercise(base, 9).currentExercise).toBe(1);
    expect(d.goToExercise(base, -1).currentExercise).toBe(0);
  });

  it('only resumes drafts for the same member within a day', () => {
    expect(d.isDraftUsable(base, 'usr_1', start.getTime() + 3600_000)).toBe(true);
    expect(d.isDraftUsable(base, 'usr_2', start.getTime())).toBe(false);
    expect(d.isDraftUsable(base, 'usr_1', start.getTime() + 25 * 3600_000)).toBe(false);
    expect(d.isDraftUsable(null, 'usr_1')).toBe(false);
  });
});

describe('workout formatting', () => {
  it('summarises sets', () => {
    expect(summariseSets(workout.exercises[0].sets)).toBe('2 × 8 · 50 kg');
    expect(summariseSets(workout.exercises[1].sets)).toBe('1 × 12 · Bodyweight');
  });
  it('formats clocks', () => {
    expect(formatClock(75)).toBe('1:15');
    expect(formatClock(3725)).toBe('1:02:05');
  });
});
