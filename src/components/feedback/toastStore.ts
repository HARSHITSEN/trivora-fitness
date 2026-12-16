import { create } from 'zustand';

export type ToastTone = 'success' | 'error' | 'info';
export type ToastMessage = { id: number; tone: ToastTone; title: string; message?: string };

type ToastState = {
  current: ToastMessage | null;
  show: (toast: Omit<ToastMessage, 'id'>) => void;
  dismiss: () => void;
};

let nextId = 1;

export const useToastStore = create<ToastState>()((set) => ({
  current: null,
  show: (toast) => set({ current: { ...toast, id: nextId++ } }),
  dismiss: () => set({ current: null }),
}));

/** Imperative helper usable from mutations and services. */
export const toast = {
  success: (title: string, message?: string) => useToastStore.getState().show({ tone: 'success', title, message }),
  error: (title: string, message?: string) => useToastStore.getState().show({ tone: 'error', title, message }),
  info: (title: string, message?: string) => useToastStore.getState().show({ tone: 'info', title, message }),
};
