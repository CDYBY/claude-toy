// src/types/utools.d.ts
// uTools API 类型定义

declare global {
  interface Window {
    claudeCodeAPI: {
      storage: {
        getApiKey: () => string | null;
        setApiKey: (key: string) => void;
        getApiUrl: () => string | null;
        setApiUrl: (url: string) => void;
        getSessions: () => any[];
        setSessions: (sessions: any[]) => void;
        getCurrentSessionId: () => string | null;
        setCurrentSessionId: (id: string) => void;
        getSettings: () => any;
        setSettings: (settings: any) => void;
        clearAll: () => void;
      };
      initializeClient: () => { success: boolean; error?: string };
      initializeToolRegistry: (workingDir: string) => { success: boolean; error?: string };
      sendMessage: (options: any) => Promise<void>;
      abortCurrentRequest: () => void;
      selectWorkingDirectory: () => string | null;
      selectFile: () => string | null;
      getDefaultSystemPrompt: () => string;
    };
  }

  const utools: {
    dbStorage: {
      getItem: (key: string) => any;
      setItem: (key: string, value: any) => void;
      removeItem: (key: string) => void;
    };
    showOpenDialog: (options: any) => string[] | null;
    onPluginEnter: (callback: (data: any) => void) => void;
    outPlugin: () => void;
  };
}

export {};
