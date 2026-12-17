export const muscleGroups = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'fullBody', 'cardio'] as const;
export type MuscleGroup = (typeof muscleGroups)[number];

export const muscleGroupLabel: Record<MuscleGroup, string> = {
  chest: 'Chest',
  back: 'Back',
  legs: 'Legs',
  shoulders: 'Shoulders',
  arms: 'Arms',
  core: 'Core',
  fullBody: 'Full body',
  cardio: 'Cardio',
};

export type ExerciseLevel = 'beginner' | 'intermediate' | 'advanced';

export type ExerciseSummary = {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: string;
  level: ExerciseLevel;
  /** Optional demo image hosted by the gym; the app falls back to an icon tile. */
  thumbnailUrl: string | null;
};

export type Exercise = ExerciseSummary & {
  primaryMuscles: string[];
  instructions: string[];
  tips: string[];
};
