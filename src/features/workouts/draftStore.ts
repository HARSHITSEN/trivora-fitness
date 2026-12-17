import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { onSignedOut } from '@/core/auth';

import * as d from './draft';
import type { WorkoutDetail } from './types';

type DraftState = {
  draft: d.WorkoutDraft | null;
  hydrated: boolean;
  start: (workout: WorkoutDetail, userId: string) => void;
  update: (fn: (draft: d.WorkoutDraft) => d.WorkoutDraft) => void;
  discard: () => void;
};

/**
 * The in-progress workout is persisted after every change so closing the app,
 * a crash or a phone call never loses logged sets. It holds only the workout
 * plan and the reps/weights logged, and is wiped on sign-out.
 */
export const useWorkoutDraftStore = create<DraftState>()(
  persist(
    (set) => ({
      draft: null,
      hydrated: false,
      start: (workout, userId) => set({ draft: d.createDraft(workout, userId) }),
      update: (fn) => set((s) => (s.draft ? { draft: fn(s.draft) } : s)),
      discard: () => set({ draft: null }),
    }),
    {
      name: 'trivora.workout-draft.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ draft: s.draft }),
      onRehydrateStorage: () => (state) => {
        // Drop drafts that are unreadable or older than a day.
        const draft = state?.draft ?? null;
        const usable = d.isDraftUsable(draft, draft?.userId);
        useWorkoutDraftStore.setState({ hydrated: true, draft: usable ? draft : null });
      },
    },
  ),
);

onSignedOut(() => useWorkoutDraftStore.getState().discard());

/** The current member's in-progress workout, or null. */
export function useActiveDraft(userId: string | undefined) {
  const draft = useWorkoutDraftStore((s) => s.draft);
  return draft && userId && draft.userId === userId ? draft : null;
}
