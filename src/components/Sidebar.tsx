// src/components/Sidebar.tsx
// 侧边栏组件 - 包含会话列表和设置

import React, { useState } from 'react';
import { useSessionStore } from '../stores/sessionStore';

interface SidebarProps {
  onOpenSettings: () => void;
  onNewSession: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenSettings, onNewSession }) => {
  const { sessions, currentSessionId, selectSession, deleteSession } = useSessionStore();
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleDelete = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (deleteConfirm === sessionId) {
      deleteSession(sessionId);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(sessionId);
      // 3秒后自动取消确认状态
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  return (
    <div style={styles.container}>
      {/* 头部 */}
      <div style={styles.header}>
        <h2 style={styles.title}>Claude Code</h2>
      </div>

      {/* 新建会话按钮 */}
      <div style={styles.actions}>
        <button style={styles.newButton} onClick={onNewSession}>
          + 新建会话
        </button>
      </div>

      {/* 会话列表 */}
      <div style={styles.sessionList}>
        {sessions.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.emptyText}>暂无会话</p>
            <p style={styles.emptyHint}>点击上方按钮创建新会话</p>
          </div>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              style={{
                ...styles.sessionItem,
                ...(currentSessionId === session.id ? styles.sessionItemActive : {})
              }}
              onClick={() => selectSession(session.id)}
            >
              <div style={styles.sessionInfo}>
                <div style={styles.sessionName}>{session.name}</div>
                <div style={styles.sessionMeta}>
                  <span style={styles.sessionMessageCount}>
                    {session.messages.length} 条消息
                  </span>
                  <span style={styles.sessionTime}>
                    {new Date(session.updatedAt).toLocaleDateString()}
                  </span>
                </div>
                <div style={styles.sessionPath}>
                  📁 {session.workingDirectory}
                </div>
              </div>
              <button
                style={{
                  ...styles.deleteButton,
                  ...(deleteConfirm === session.id ? styles.deleteButtonConfirm : {})
                }}
                onClick={(e) => handleDelete(session.id, e)}
              >
                {deleteConfirm === session.id ? '确认删除?' : '×'}
              </button>
            </div>
          ))
        )}
      </div>

      {/* 底部设置 */}
      <div style={styles.footer}>
        <button style={styles.settingsButton} onClick={onOpenSettings}>
          ⚙️ 设置
        </button>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: '#fafafa',
    borderRight: '1px solid #e0e0e0'
  },
  header: {
    padding: '20px 16px',
    borderBottom: '1px solid #e0e0e0'
  },
  title: {
    margin: 0,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1890ff'
  },
  actions: {
    padding: '12px 16px',
    borderBottom: '1px solid #e0e0e0'
  },
  newButton: {
    width: '100%',
    padding: '10px',
    backgroundColor: '#1890ff',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  sessionList: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px'
  },
  emptyState: {
    padding: '40px 20px',
    textAlign: 'center'
  },
  emptyText: {
    margin: '0 0 8px 0',
    fontSize: 14,
    color: '#666'
  },
  emptyHint: {
    margin: 0,
    fontSize: 12,
    color: '#999'
  },
  sessionItem: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: '12px',
    marginBottom: '6px',
    borderRadius: '8px',
    backgroundColor: '#fff',
    cursor: 'pointer',
    transition: 'all 0.2s',
    border: '2px solid transparent'
  },
  sessionItemActive: {
    backgroundColor: '#e6f7ff',
    borderColor: '#1890ff'
  },
  sessionInfo: {
    flex: 1,
    minWidth: 0
  },
  sessionName: {
    fontSize: 14,
    fontWeight: 600,
    color: '#333',
    marginBottom: '4px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  sessionMeta: {
    display: 'flex',
    gap: '8px',
    marginBottom: '4px'
  },
  sessionMessageCount: {
    fontSize: 11,
    color: '#666'
  },
  sessionTime: {
    fontSize: 11,
    color: '#999'
  },
  sessionPath: {
    fontSize: 11,
    color: '#666',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  deleteButton: {
    width: '24px',
    height: '24px',
    padding: 0,
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    fontSize: 18,
    color: '#999',
    cursor: 'pointer',
    transition: 'all 0.2s',
    flexShrink: 0,
    marginLeft: '8px'
  },
  deleteButtonConfirm: {
    backgroundColor: '#ff4d4f',
    color: '#fff',
    fontSize: 10
  },
  footer: {
    padding: '12px 16px',
    borderTop: '1px solid #e0e0e0'
  },
  settingsButton: {
    width: '100%',
    padding: '10px',
    backgroundColor: '#fff',
    color: '#333',
    border: '1px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: 14,
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  }
};
