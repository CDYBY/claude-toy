// src/components/ConfirmDialog.tsx
// 确认对话框组件

import React from 'react';
import { useTerminalStore } from '../stores/terminalStore';

export const ConfirmDialog: React.FC = () => {
  const { awaitingConfirmation, confirmationMessage, resolveConfirmation } = useTerminalStore();

  if (!awaitingConfirmation) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h3 style={styles.title}>需要确认</h3>
        <p style={styles.message}>{confirmationMessage}</p>
        <div style={styles.buttons}>
          <button
            onClick={() => resolveConfirmation(true)}
            style={styles.confirmButton}
          >
            确认
          </button>
          <button
            onClick={() => resolveConfirmation(false)}
            style={styles.cancelButton}
          >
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
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000
  },
  modal: {
    backgroundColor: '#2d2d2d',
    borderRadius: 8,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    color: '#e5e5e5',
    border: '2px solid #e5e510'
  },
  title: {
    margin: '0 0 16px 0',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e5e510'
  },
  message: {
    marginBottom: 24,
    fontSize: 14,
    lineHeight: 1.5,
    whiteSpace: 'pre-wrap'
  },
  buttons: {
    display: 'flex',
    gap: 12
  },
  confirmButton: {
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
    backgroundColor: '#cd3131',
    border: 'none',
    borderRadius: 4,
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    cursor: 'pointer'
  }
};
