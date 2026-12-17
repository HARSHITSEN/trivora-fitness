import type { MuscleGroup } from '@/features/exercises/types';

export type WorkoutSummary = {
  id: string;
  title: string;
  category: string;
  exerciseCount: number;
  estimatedMinutes: number;
  /** 0 = Monday … 6 = Sunday; null when the workout isn't tied to a weekday. */
  dayOfWeek: number | null;
  lastCompletedAt: string | null;
};

export type WorkoutPlan = {
  id: string;
  name: string;
  goal: string;
  trainerName: string | null;
  startDate: string;
  weekNumber: number;
  totalWeeks: number | null;
  workouts: WorkoutSummary[];
  todayWorkoutId: string | null;
};

export type PlannedSet = { reps: number; weightKg: number | null; restSeconds: number };

export type WorkoutExercise = {
  id: string;
  exerciseId: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: string;
  notes: string | null;
  sets: PlannedSet[];
};

export type WorkoutDetail = WorkoutSummary & {
  description: string | null;
  trainerName: string | null;
  exercises: WorkoutExercise[];
};

export type CompletedSet = { exerciseId: string; setIndex: number; reps: number; weightKg: number | null };

export type WorkoutSessionInput = {
  /** Generated on the device when the workout starts; makes the upload idempotent. */
  clientSessionId: string;
  workoutId: string;
  startedAt: string;
  completedAt: string;
  sets: CompletedSet[];
};

export type WorkoutSession = {
  id: string;
  workoutId: string;
  title: string;
  startedAt: string;
  completedAt: string;
  durationMinutes: number;
  completedSets: number;
  totalSets: number;
  volumeKg: number;
};
