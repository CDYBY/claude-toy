// src/components/CombinedSidebar.tsx
// 综合侧边栏 - 包含会话列表、模型选择器、设置

import React, { useState } from 'react';
import { useSessionStore } from '../stores/sessionStore';

interface CombinedSidebarProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
  onOpenSettings: () => void;
  onNewSession: () => void;
}

const AVAILABLE_MODELS = [
  { id: 'claude-sonnet-4-5-20250929', name: 'Sonnet 4.5', short: 'S4.5' },
  { id: 'claude-opus-4-5-20251101', name: 'Opus 4.5', short: 'O4.5' },
  { id: 'claude-3-5-sonnet-20241022', name: 'Sonnet 3.5', short: 'S3.5' },
  { id: 'claude-3-opus-20240229', name: 'Opus 3', short: 'O3' }
];

export const CombinedSidebar: React.FC<CombinedSidebarProps> = ({
  selectedModel,
  onModelChange,
  onOpenSettings,
  onNewSession
}) => {
  const { sessions, currentSessionId, selectSession, deleteSession } = useSessionStore();
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleDelete = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (deleteConfirm === sessionId) {
      deleteSession(sessionId);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(sessionId);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  return (
    <div style={styles.container}>
      {/* 顶部操作区 */}
      <div style={styles.topSection}>
        <button style={styles.newButton} onClick={onNewSession}>
          + 新建会话
        </button>
      </div>

      {/* 模型选择区 */}
      <div style={styles.modelSection}>
        <div style={styles.sectionTitle}>模型选择</div>
        <div style={styles.modelList}>
          {AVAILABLE_MODELS.map((model) => (
            <div
              key={model.id}
              style={{
                ...styles.modelItem,
                ...(selectedModel === model.id ? styles.modelItemActive : {})
              }}
              onClick={() => onModelChange(model.id)}
            >
              <span style={styles.modelShort}>{model.short}</span>
              <span style={styles.modelName}>{model.name}</span>
              {selectedModel === model.id && (
                <span style={styles.checkmark}>✓</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 会话列表区 */}
      <div style={styles.sessionSection}>
        <div style={styles.sectionTitle}>会话列表</div>
        <div style={styles.sessionList}>
          {sessions.length === 0 ? (
            <div style={styles.emptyState}>暂无会话</div>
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
                    {session.messages.length} 条消息
                  </div>
                </div>
                <button
                  style={{
                    ...styles.deleteButton,
                    ...(deleteConfirm === session.id ? styles.deleteButtonConfirm : {})
                  }}
                  onClick={(e) => handleDelete(session.id, e)}
                >
                  {deleteConfirm === session.id ? '确认?' : '×'}
                </button>
              </div>
            ))
          )}
        </div>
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
  topSection: {
    padding: '12px',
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
    cursor: 'pointer'
  },
  modelSection: {
    padding: '12px',
    borderBottom: '1px solid #e0e0e0'
  },
  sessionSection: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    padding: '12px'
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 600,
    color: '#666',
    marginBottom: '8px',
    textTransform: 'uppercase'
  },
  modelList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  modelItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px',
    borderRadius: '6px',
    backgroundColor: '#fff',
    cursor: 'pointer',
    transition: 'all 0.2s',
    border: '1px solid #e5e5e5'
  },
  modelItemActive: {
    backgroundColor: '#e6f7ff',
    borderColor: '#1890ff'
  },
  modelShort: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1890ff',
    minWidth: '30px'
  },
  modelName: {
    flex: 1,
    fontSize: 12,
    color: '#333'
  },
  checkmark: {
    color: '#1890ff',
    fontSize: 14,
    fontWeight: 'bold'
  },
  sessionList: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  emptyState: {
    padding: '20px',
    textAlign: 'center',
    fontSize: 12,
    color: '#999'
  },
  sessionItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px',
    borderRadius: '6px',
    backgroundColor: '#fff',
    cursor: 'pointer',
    transition: 'all 0.2s',
    border: '1px solid #e5e5e5'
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
    fontSize: 13,
    fontWeight: 600,
    color: '#333',
    marginBottom: '2px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  sessionMeta: {
    fontSize: 11,
    color: '#999'
  },
  deleteButton: {
    width: '20px',
    height: '20px',
    padding: 0,
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    fontSize: 16,
    color: '#999',
    cursor: 'pointer',
    flexShrink: 0,
    marginLeft: '8px'
  },
  deleteButtonConfirm: {
    backgroundColor: '#ff4d4f',
    color: '#fff',
    fontSize: 9
  },
  footer: {
    padding: '12px',
    borderTop: '1px solid #e0e0e0'
  },
  settingsButton: {
    width: '100%',
    padding: '8px',
    backgroundColor: '#fff',
    color: '#333',
    border: '1px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: 13,
    cursor: 'pointer'
  }
};
