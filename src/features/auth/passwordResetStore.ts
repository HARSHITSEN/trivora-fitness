import { create } from 'zustand';

/**
 * Holds the short-lived reset token in memory only, so it never appears in a
 * URL, navigation state or persistent storage.
 */
type PasswordResetState = {
  resetToken: string | null;
  setResetToken: (token: string | null) => void;
};

export const usePasswordResetStore = create<PasswordResetState>()((set) => ({
  resetToken: null,
  setResetToken: (resetToken) => set({ resetToken }),
}));
