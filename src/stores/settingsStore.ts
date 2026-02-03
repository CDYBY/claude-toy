// src/stores/settingsStore.ts
// 设置状态管理

import { create } from 'zustand';

interface Settings {
  model: string;
  maxTokens: number;
  autoConfirm: boolean;
}

interface SettingsState {
  settings: Settings;
  apiKey: string | null;
  apiUrl: string | null;
  model: string;

  loadSettings: () => void;
  saveSettings: (settings: Partial<Settings>) => void;
  setApiKey: (key: string) => void;
  setApiUrl: (url: string) => void;
  setModel: (model: string) => void;
  getApiKey: () => string | null;
  getApiUrl: () => string | null;
  clearApiKey: () => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: {
    model: 'claude-sonnet-4-5-20250929',
    maxTokens: 8192,
    autoConfirm: false
  },
  apiKey: null,
  apiUrl: null,
  model: 'claude-sonnet-4-5-20250929',

  loadSettings: () => {
    const settings = window.claudeCodeAPI.storage.getSettings();
    const apiKey = window.claudeCodeAPI.storage.getApiKey();
    const apiUrl = window.claudeCodeAPI.storage.getApiUrl();
    set({ settings, apiKey, apiUrl, model: settings.model || 'claude-sonnet-4-5-20250929' });
  },

  saveSettings: (newSettings: Partial<Settings>) => {
    set((state) => {
      const settings = { ...state.settings, ...newSettings };
      window.claudeCodeAPI.storage.setSettings(settings);
      return { settings, model: settings.model };
    });
  },

  setModel: (model: string) => {
    set({ model });
    get().saveSettings({ model });
  },

  setApiKey: (key: string) => {
    window.claudeCodeAPI.storage.setApiKey(key);
    set({ apiKey: key });
    window.claudeCodeAPI.initializeClient();
  },

  setApiUrl: (url: string) => {
    window.claudeCodeAPI.storage.setApiUrl(url);
    set({ apiUrl: url });
    window.claudeCodeAPI.initializeClient();
  },

  getApiKey: () => {
    return get().apiKey;
  },

  getApiUrl: () => {
    return get().apiUrl;
  },

  clearApiKey: () => {
    window.claudeCodeAPI.storage.setApiKey('');
    set({ apiKey: null });
  }
}));
