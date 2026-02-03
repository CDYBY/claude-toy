// src/types/session.d.ts
// 会话类型定义

import { Message } from './claude';

export interface Session {
  id: string;
  name: string;
  messages: Message[];
  workingDirectory: string;
  createdAt: number;
  updatedAt: number;
}

export interface SessionStore {
  sessions: Session[];
  currentSessionId: string | null;
  createSession: (name: string, workingDirectory: string) => Session;
  deleteSession: (id: string) => void;
  switchSession: (id: string) => void;
  getCurrentSession: () => Session | null;
  addMessage: (message: Message) => void;
  updateLastMessage: (content: any) => void;
  loadSessions: () => void;
  saveSessions: () => void;
}
