// src/components/NewSessionDialog.tsx
// 新建会话对话框

import React, { useState } from 'react';
import { useSessionStore } from '../stores/sessionStore';

export const NewSessionDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [name, setName] = useState(`Session ${Date.now()}`);
  const [workingDirectory, setWorkingDirectory] = useState('');
  const createSession = useSessionStore((state) => state.createSession);

  const handleSelectDirectory = () => {
    const dir = window.claudeCodeAPI.selectWorkingDirectory();
    if (dir) {
      setWorkingDirectory(dir);
    }
  };

  const handleCreate = () => {
    if (!workingDirectory) {
      alert('请选择工作目录');
      return;
    }

    createSession(name, workingDirectory);
    onClose();
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2 style={styles.title}>新建会话</h2>

        <div style={styles.section}>
          <label style={styles.label}>会话名称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="我的项目"
            style={styles.input}
            autoFocus
          />
        </div>

        <div style={styles.section}>
          <label style={styles.label}>工作目录</label>
          <div style={styles.pathInput}>
            <input
              type="text"
              value={workingDirectory}
              readOnly
              placeholder="选择一个目录..."
              style={{ ...styles.input, flex: 1 }}
            />
            <button onClick={handleSelectDirectory} style={styles.selectButton}>
              浏览
            </button>
          </div>
        </div>

        <div style={styles.buttons}>
          <button onClick={handleCreate} style={styles.createButton}>
            创建
          </button>
          <button onClick={onClose} style={styles.cancelButton}>
            取消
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
    maxWidth: 500,
    color: '#e5e5e5'
  },
  title: {
    margin: '0 0 24px 0',
    fontSize: 24,
    fontWeight: 'bold'
  },
  section: {
    marginBottom: 20
  },
  label: {
    display: 'block',
    marginBottom: 8,
    fontSize: 14,
    fontWeight: 'bold'
  },
  input: {
    width: '100%',
    padding: 8,
    backgroundColor: '#1e1e1e',
    border: '1px solid #444',
    borderRadius: 4,
    color: '#e5e5e5',
    fontSize: 14,
    boxSizing: 'border-box'
  },
  pathInput: {
    display: 'flex',
    gap: 8
  },
  selectButton: {
    padding: '8px 16px',
    backgroundColor: '#2472c8',
    border: 'none',
    borderRadius: 4,
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  buttons: {
    display: 'flex',
    gap: 12,
    marginTop: 24
  },
  createButton: {
    flex: 1,
    padding: 10,
    backgroundColor: '#0dbc79',
    border: 'none',
    borderRadius: 4,
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  cancelButton: {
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
