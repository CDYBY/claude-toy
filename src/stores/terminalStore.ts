// src/stores/terminalStore.ts
// 终端状态管理

import { create } from 'zustand';

interface TerminalState {
  isLoading: boolean;
  currentInput: string;
  awaitingConfirmation: boolean;
  confirmationMessage: string;
  pendingConfirmation: ((confirmed: boolean) => void) | null;

  setLoading: (loading: boolean) => void;
  setCurrentInput: (input: string) => void;
  requestConfirmation: (message: string) => Promise<boolean>;
  resolveConfirmation: (confirmed: boolean) => void;
}

export const useTerminalStore = create<TerminalState>((set, get) => ({
  isLoading: false,
  currentInput: '',
  awaitingConfirmation: false,
  confirmationMessage: '',
  pendingConfirmation: null,

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setCurrentInput: (input: string) => {
    set({ currentInput: input });
  },

  requestConfirmation: (message: string) => {
    return new Promise<boolean>((resolve) => {
      set({
        awaitingConfirmation: true,
        confirmationMessage: message,
        pendingConfirmation: resolve
      });
    });
  },

  resolveConfirmation: (confirmed: boolean) => {
    const { pendingConfirmation } = get();
    if (pendingConfirmation) {
      pendingConfirmation(confirmed);
      set({
        awaitingConfirmation: false,
        confirmationMessage: '',
        pendingConfirmation: null
      });
    }
  }
}));
