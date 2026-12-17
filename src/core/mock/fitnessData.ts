/** Static catalogue for the dev/preview mock: a gym exercise library and a trainer-assigned plan. */

type Group = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core' | 'fullBody' | 'cardio';
type Level = 'beginner' | 'intermediate' | 'advanced';

export type MockExercise = {
  id: string;
  name: string;
  muscleGroup: Group;
  equipment: string;
  level: Level;
  thumbnailUrl: null;
  primaryMuscles: string[];
  instructions: string[];
  tips: string[];
};

const ex = (id: string, name: string, muscleGroup: Group, equipment: string, level: Level, primaryMuscles: string[], instructions: string[], tips: string[]): MockExercise => ({
  id,
  name,
  muscleGroup,
  equipment,
  level,
  thumbnailUrl: null,
  primaryMuscles,
  instructions,
  tips,
});

export const mockExercises: MockExercise[] = [
  ex('ex_bench', 'Barbell Bench Press', 'chest', 'Barbell', 'intermediate', ['Chest', 'Front delts', 'Triceps'], ['Lie on the bench with eyes under the bar and feet flat.', 'Grip slightly wider than shoulder width and unrack with straight arms.', 'Lower the bar to mid-chest with elbows about 45° from your body.', 'Press back up until your arms are straight.'], ['Keep your shoulder blades pinched together.', 'Use a spotter or safety arms for heavy sets.']),
  ex('ex_incline_db', 'Incline Dumbbell Press', 'chest', 'Dumbbells', 'beginner', ['Upper chest', 'Front delts'], ['Set the bench to 30°.', 'Press the dumbbells up from shoulder level until arms are straight.', 'Lower under control to the sides of your chest.'], ['Don’t let the dumbbells clash at the top.']),
  ex('ex_pushup', 'Push-up', 'chest', 'Bodyweight', 'beginner', ['Chest', 'Triceps', 'Core'], ['Start in a high plank with hands under shoulders.', 'Lower your chest to just above the floor.', 'Push back up, keeping your body in one line.'], ['Elevate your hands on a bench to make it easier.']),
  ex('ex_row', 'Barbell Row', 'back', 'Barbell', 'intermediate', ['Lats', 'Mid back', 'Biceps'], ['Hinge at the hips with a flat back, bar hanging at arm’s length.', 'Pull the bar to your lower ribs.', 'Lower it under control.'], ['Keep your torso still: no swinging.']),
  ex('ex_pulldown', 'Lat Pulldown', 'back', 'Cable machine', 'beginner', ['Lats', 'Biceps'], ['Sit with thighs under the pads and grip the bar wide.', 'Pull the bar to your upper chest, driving elbows down.', 'Return slowly to full stretch.'], ['Lean back only slightly.']),
  ex('ex_cable_row', 'Seated Cable Row', 'back', 'Cable machine', 'beginner', ['Mid back', 'Lats'], ['Sit tall with a slight knee bend.', 'Pull the handle to your stomach, squeezing shoulder blades together.', 'Extend your arms slowly.'], ['Don’t round your lower back at the stretch.']),
  ex('ex_squat', 'Back Squat', 'legs', 'Barbell', 'intermediate', ['Quads', 'Glutes', 'Adductors'], ['Bar on upper back, feet shoulder width apart.', 'Brace and sit down between your hips until thighs are at least parallel.', 'Drive up through the whole foot.'], ['Knees track over toes.', 'Set the safety pins just below your bottom position.']),
  ex('ex_rdl', 'Romanian Deadlift', 'legs', 'Barbell', 'intermediate', ['Hamstrings', 'Glutes'], ['Hold the bar at hip height with soft knees.', 'Push your hips back, sliding the bar down your thighs.', 'Stop when you feel a hamstring stretch, then stand up.'], ['Keep the bar close to your legs.']),
  ex('ex_leg_press', 'Leg Press', 'legs', 'Machine', 'beginner', ['Quads', 'Glutes'], ['Feet shoulder width on the platform.', 'Lower until knees reach about 90°.', 'Press back without locking your knees.'], ['Keep your lower back on the pad.']),
  ex('ex_lunge', 'Walking Lunge', 'legs', 'Dumbbells', 'beginner', ['Quads', 'Glutes'], ['Hold dumbbells at your sides.', 'Step forward and lower until both knees are at about 90°.', 'Push through the front foot into the next step.'], ['Take steps long enough that the front knee stays over the ankle.']),
  ex('ex_ohp', 'Overhead Press', 'shoulders', 'Barbell', 'intermediate', ['Front delts', 'Triceps'], ['Bar at collarbone height, grip just outside shoulders.', 'Press straight up, moving your head back then through.', 'Lower to the start under control.'], ['Squeeze glutes to avoid arching your back.']),
  ex('ex_lateral', 'Lateral Raise', 'shoulders', 'Dumbbells', 'beginner', ['Side delts'], ['Stand with dumbbells at your sides.', 'Raise them out to shoulder height with a slight elbow bend.', 'Lower slowly.'], ['Lead with your elbows, not your hands.']),
  ex('ex_curl', 'Dumbbell Curl', 'arms', 'Dumbbells', 'beginner', ['Biceps'], ['Stand with palms facing forward.', 'Curl the dumbbells up without moving your elbows.', 'Lower fully.'], ['Avoid swinging your body.']),
  ex('ex_pushdown', 'Triceps Pushdown', 'arms', 'Cable machine', 'beginner', ['Triceps'], ['Hold the bar with elbows tucked at your sides.', 'Push down until your arms are straight.', 'Let it rise back to about 90°.'], ['Only your forearms should move.']),
  ex('ex_knee_raise', 'Hanging Knee Raise', 'core', 'Pull-up bar', 'intermediate', ['Lower abs', 'Hip flexors'], ['Hang from the bar with straight arms.', 'Bring your knees up towards your chest.', 'Lower without swinging.'], ['Exhale as you lift.']),
  ex('ex_plank', 'Plank', 'core', 'Bodyweight', 'beginner', ['Core'], ['Forearms on the floor, elbows under shoulders.', 'Hold your body in one straight line.'], ['Don’t let your hips sag.']),
  ex('ex_kb_swing', 'Kettlebell Swing', 'fullBody', 'Kettlebell', 'intermediate', ['Glutes', 'Hamstrings', 'Core'], ['Hike the bell back between your legs.', 'Snap your hips forward to swing it to chest height.', 'Let it fall back and repeat.'], ['It’s a hip hinge, not a squat.']),
  ex('ex_rower', 'Rowing Machine', 'cardio', 'Rower', 'beginner', ['Legs', 'Back', 'Cardio'], ['Push with your legs, then lean back, then pull the handle.', 'Return arms, body, then legs.'], ['Legs drive most of each stroke.']),
];

type PlanSet = { reps: number; weightKg: number | null; restSeconds: number };
type PlanExercise = { exerciseId: string; sets: PlanSet[]; notes: string | null };
export type MockWorkout = { id: string; title: string; category: string; dayOfWeek: number; estimatedMinutes: number; description: string; exercises: PlanExercise[] };

const sets = (n: number, reps: number, weightKg: number | null, restSeconds: number): PlanSet[] => Array.from({ length: n }, () => ({ reps, weightKg, restSeconds }));

export const mockWorkouts: MockWorkout[] = [
  {
    id: 'wo_upper',
    title: 'Upper Body Strength',
    category: 'Strength',
    dayOfWeek: 0,
    estimatedMinutes: 55,
    description: 'Heavy compound pressing and pulling, then arm accessories.',
    exercises: [
      { exerciseId: 'ex_bench', sets: sets(4, 8, 50, 90), notes: 'Last set: stop 1–2 reps before failure.' },
      { exerciseId: 'ex_row', sets: sets(4, 8, 45, 90), notes: null },
      { exerciseId: 'ex_ohp', sets: sets(3, 10, 25, 75), notes: null },
      { exerciseId: 'ex_pulldown', sets: sets(3, 10, 40, 60), notes: null },
      { exerciseId: 'ex_curl', sets: sets(3, 12, 10, 45), notes: null },
      { exerciseId: 'ex_pushdown', sets: sets(3, 12, 15, 45), notes: null },
    ],
  },
  {
    id: 'wo_lower',
    title: 'Lower Body Power',
    category: 'Strength',
    dayOfWeek: 1,
    estimatedMinutes: 50,
    description: 'Squat-focused day with hinge and single-leg work.',
    exercises: [
      { exerciseId: 'ex_squat', sets: sets(4, 6, 60, 120), notes: 'Warm up with an empty bar first.' },
      { exerciseId: 'ex_rdl', sets: sets(3, 8, 50, 90), notes: null },
      { exerciseId: 'ex_leg_press', sets: sets(3, 10, 100, 75), notes: null },
      { exerciseId: 'ex_lunge', sets: sets(3, 10, 12, 60), notes: '10 steps per leg.' },
      { exerciseId: 'ex_knee_raise', sets: sets(3, 12, null, 45), notes: null },
    ],
  },
  {
    id: 'wo_push',
    title: 'Push & Core',
    category: 'Hypertrophy',
    dayOfWeek: 3,
    estimatedMinutes: 45,
    description: 'Moderate-weight pressing with shoulder and core finishers.',
    exercises: [
      { exerciseId: 'ex_incline_db', sets: sets(4, 10, 18, 75), notes: null },
      { exerciseId: 'ex_pushup', sets: sets(3, 12, null, 60), notes: null },
      { exerciseId: 'ex_lateral', sets: sets(3, 15, 6, 45), notes: null },
      { exerciseId: 'ex_pushdown', sets: sets(3, 12, 15, 45), notes: null },
      { exerciseId: 'ex_knee_raise', sets: sets(3, 12, null, 45), notes: null },
    ],
  },
  {
    id: 'wo_full',
    title: 'Full Body Conditioning',
    category: 'Conditioning',
    dayOfWeek: 5,
    estimatedMinutes: 40,
    description: 'Short rests to keep your heart rate up.',
    exercises: [
      { exerciseId: 'ex_kb_swing', sets: sets(4, 15, 16, 45), notes: null },
      { exerciseId: 'ex_pushup', sets: sets(3, 12, null, 45), notes: null },
      { exerciseId: 'ex_cable_row', sets: sets(3, 12, 35, 45), notes: null },
      { exerciseId: 'ex_lunge', sets: sets(3, 10, 10, 45), notes: null },
    ],
  },
];

export const mockPlanMeta = {
  id: 'plan_foundations',
  name: 'Strength Foundations',
  goal: 'Build base strength with four sessions a week',
  trainerName: 'Rohan Kapoor',
  totalWeeks: 12,
};

/** 0 = Monday … 6 = Sunday. */
export const weekdayIndex = (d: Date) => (d.getDay() + 6) % 7;

export function todayMockWorkout(now = new Date()) {
  return mockWorkouts.find((w) => w.dayOfWeek === weekdayIndex(now)) ?? null;
}

export function exerciseById(id: string) {
  return mockExercises.find((e) => e.id === id);
}
