// src/stores/sessionStore.ts
// 会话状态管理

import { create } from 'zustand';
import type { Session } from '../types/session';
import type { Message } from '../types/claude';

interface SessionState {
  sessions: Session[];
  currentSessionId: string | null;

  createSession: (name: string, workingDirectory: string) => Session;
  deleteSession: (id: string) => void;
  switchSession: (id: string) => void;
  selectSession: (id: string) => void;
  getCurrentSession: () => Session | null;
  addMessage: (message: Message) => void;
  updateLastMessage: (content: any) => void;
  clearMessages: () => void;
  loadSessions: () => void;
  saveSessions: () => void;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  sessions: [],
  currentSessionId: null,

  createSession: (name: string, workingDirectory: string) => {
    const session: Session = {
      id: Date.now().toString(),
      name,
      messages: [],
      workingDirectory,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    set((state) => ({
      sessions: [...state.sessions, session],
      currentSessionId: session.id
    }));

    get().saveSessions();

    const result = window.claudeCodeAPI.initializeToolRegistry(workingDirectory);
    if (!result.success) {
      console.error('Failed to initialize tool registry:', result.error);
    }

    return session;
  },

  deleteSession: (id: string) => {
    set((state) => {
      const newSessions = state.sessions.filter(s => s.id !== id);
      const newCurrentId = state.currentSessionId === id
        ? (newSessions.length > 0 ? newSessions[0].id : null)
        : state.currentSessionId;

      return {
        sessions: newSessions,
        currentSessionId: newCurrentId
      };
    });

    get().saveSessions();
  },

  switchSession: (id: string) => {
    const session = get().sessions.find(s => s.id === id);
    if (session) {
      set({ currentSessionId: id });
      window.claudeCodeAPI.storage.setCurrentSessionId(id);

      const result = window.claudeCodeAPI.initializeToolRegistry(session.workingDirectory);
      if (!result.success) {
        console.error('Failed to initialize tool registry:', result.error);
      }
    }
  },

  selectSession: (id: string) => {
    get().switchSession(id);
  },

  getCurrentSession: () => {
    const { sessions, currentSessionId } = get();
    return sessions.find(s => s.id === currentSessionId) || null;
  },

  addMessage: (message: Message) => {
    set((state) => {
      const sessions = state.sessions.map(session => {
        if (session.id === state.currentSessionId) {
          return {
            ...session,
            messages: [...session.messages, message],
            updatedAt: Date.now()
          };
        }
        return session;
      });

      return { sessions };
    });

    get().saveSessions();
  },

  updateLastMessage: (content: any) => {
    set((state) => {
      const sessions = state.sessions.map(session => {
        if (session.id === state.currentSessionId) {
          const messages = [...session.messages];
          if (messages.length > 0) {
            const lastMessage = messages[messages.length - 1];
            messages[messages.length - 1] = {
              ...lastMessage,
              content
            };
          }
          return {
            ...session,
            messages,
            updatedAt: Date.now()
          };
        }
        return session;
      });

      return { sessions };
    });

    get().saveSessions();
  },

  clearMessages: () => {
    set((state) => {
      const sessions = state.sessions.map(session => {
        if (session.id === state.currentSessionId) {
          return {
            ...session,
            messages: [],
            updatedAt: Date.now()
          };
        }
        return session;
      });

      return { sessions };
    });

    get().saveSessions();
  },

  loadSessions: () => {
    const sessions = window.claudeCodeAPI.storage.getSessions();
    const currentSessionId = window.claudeCodeAPI.storage.getCurrentSessionId();

    set({ sessions, currentSessionId });

    if (currentSessionId) {
      const session = sessions.find((s: Session) => s.id === currentSessionId);
      if (session) {
        window.claudeCodeAPI.initializeToolRegistry(session.workingDirectory);
      }
    }
  },

  saveSessions: () => {
    const { sessions, currentSessionId } = get();
    window.claudeCodeAPI.storage.setSessions(sessions);
    if (currentSessionId) {
      window.claudeCodeAPI.storage.setCurrentSessionId(currentSessionId);
    }
  }
}));
