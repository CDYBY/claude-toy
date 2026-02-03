// src/components/SessionList.tsx
// 会话列表组件

import React from 'react';
import { useSessionStore } from '../stores/sessionStore';

export const SessionList: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { sessions, currentSessionId, switchSession, deleteSession } = useSessionStore();

  const handleSwitch = (id: string) => {
    switchSession(id);
    onClose();
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('删除此会话？此操作无法撤销。')) {
      deleteSession(id);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2 style={styles.title}>会话列表</h2>

        <div style={styles.list}>
          {sessions.length === 0 ? (
            <p style={styles.empty}>还没有会话。创建一个开始使用吧。</p>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                style={{
                  ...styles.item,
                  ...(session.id === currentSessionId ? styles.itemActive : {})
                }}
                onClick={() => handleSwitch(session.id)}
              >
                <div style={styles.itemContent}>
                  <div style={styles.itemName}>{session.name}</div>
                  <div style={styles.itemPath}>{session.workingDirectory}</div>
                  <div style={styles.itemInfo}>
                    {session.messages.length} 条消息 · {new Date(session.updatedAt).toLocaleString()}
                  </div>
                </div>
                <button
                  onClick={(e) => handleDelete(session.id, e)}
                  style={styles.deleteButton}
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>

        <div style={styles.buttons}>
          <button onClick={onClose} style={styles.closeButton}>
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  modal: {
    backgroundColor: '#2d2d2d',
    borderRadius: 8,
    padding: 24,
    width: '90%',
    maxWidth: 600,
    maxHeight: '80vh',
    color: '#e5e5e5',
    display: 'flex',
    flexDirection: 'column'
  },
  title: {
    margin: '0 0 16px 0',
    fontSize: 24,
    fontWeight: 'bold'
  },
  list: {
    flex: 1,
    overflowY: 'auto',
    marginBottom: 16
  },
  empty: {
    textAlign: 'center',
    color: '#999',
    padding: 40
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    padding: 12,
    marginBottom: 8,
    backgroundColor: '#1e1e1e',
    borderRadius: 4,
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  itemActive: {
    backgroundColor: '#2472c8',
    borderLeft: '4px solid #3b8eea'
  },
  itemContent: {
    flex: 1
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4
  },
  itemPath: {
    fontSize: 13,
    color: '#999',
    marginBottom: 4
  },
  itemInfo: {
    fontSize: 12,
    color: '#666'
  },
  deleteButton: {
    width: 32,
    height: 32,
    backgroundColor: 'transparent',
    border: 'none',
    color: '#cd3131',
    fontSize: 24,
    cursor: 'pointer',
    borderRadius: 4
  },
  buttons: {
    display: 'flex',
    gap: 12
  },
  closeButton: {
    flex: 1,
    padding: 10,
    backgroundColor: '#444',
    border: 'none',
    borderRadius: 4,
    color: '#e5e5e5',
    fontSize: 14,
    fontWeight: 'bold',
    cursor: 'pointer'
  }
};
