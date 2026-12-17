export type Measurement = {
  id: string;
  /** YYYY-MM-DD */
  recordedOn: string;
  weightKg: number;
  bodyFatPct: number | null;
  waistCm: number | null;
  recordedBy: 'member' | 'trainer';
};

export type PersonalRecord = { exerciseId: string; exerciseName: string; weightKg: number; reps: number; achievedOn: string };

export type ProgressOverview = {
  /** Only known when the member or trainer recorded it. */
  heightCm: number | null;
  /** Oldest first. */
  measurements: Measurement[];
  /** Completed workouts per week, oldest first, Monday-based weeks. */
  weeklyWorkouts: { weekStart: string; count: number }[];
  personalRecords: PersonalRecord[];
  workoutsCompleted: number;
};

export type NewMeasurement = { recordedOn: string; weightKg: number; bodyFatPct: number | null; waistCm: number | null; heightCm: number | null };
