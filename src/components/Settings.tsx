// src/components/Settings.tsx
// 设置组件

import React, { useState, useEffect } from 'react';
import { useSettingsStore } from '../stores/settingsStore';

const DEFAULT_API_KEY = 'sk-6gzv5ugfkJpQw5Za';
const DEFAULT_API_URL = 'https://mixai.cc';
const DEFAULT_MODEL = 'claude-sonnet-4-5-20250929';

export const Settings: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { settings, apiKey, apiUrl, loadSettings, saveSettings, setApiKey, setApiUrl } = useSettingsStore();
  const [localApiKey, setLocalApiKey] = useState(apiKey || DEFAULT_API_KEY);
  const [localApiUrl, setLocalApiUrl] = useState(apiUrl || DEFAULT_API_URL);
  const [localSettings, setLocalSettings] = useState(settings);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSave = () => {
    // 如果用户没有输入，使用默认值
    const finalApiKey = localApiKey.trim() || DEFAULT_API_KEY;
    const finalApiUrl = localApiUrl.trim() || DEFAULT_API_URL;

    if (finalApiKey !== apiKey) {
      setApiKey(finalApiKey);
    }
    if (finalApiUrl !== apiUrl) {
      setApiUrl(finalApiUrl);
    }
    saveSettings(localSettings);
    onClose();
  };

  const handleUseDefault = () => {
    setLocalApiKey(DEFAULT_API_KEY);
    setLocalApiUrl(DEFAULT_API_URL);
    setLocalSettings({ ...localSettings, model: DEFAULT_MODEL });
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2 style={styles.title}>设置</h2>

        <div style={styles.section}>
          <label style={styles.label}>API Key</label>
          <input
            type="text"
            value={localApiKey}
            onChange={(e) => setLocalApiKey(e.target.value)}
            placeholder={`默认: ${DEFAULT_API_KEY}`}
            style={styles.input}
          />
          <p style={styles.hint}>
            留空则使用默认 Key
          </p>
        </div>

        <div style={styles.section}>
          <label style={styles.label}>API 地址</label>
          <input
            type="text"
            value={localApiUrl}
            onChange={(e) => setLocalApiUrl(e.target.value)}
            placeholder={`默认: ${DEFAULT_API_URL}`}
            style={styles.input}
          />
          <p style={styles.hint}>
            留空则使用默认地址
          </p>
        </div>

        <div style={styles.section}>
          <label style={styles.label}>模型选择</label>
          <select
            value={localSettings.model}
            onChange={(e) => setLocalSettings({ ...localSettings, model: e.target.value })}
            style={styles.select}
          >
            <option value="claude-sonnet-4-5-20250929">Claude Sonnet 4.5（推荐）</option>
            <option value="claude-opus-4-5-20251101">Claude Opus 4.5</option>
            <option value="claude-3-5-sonnet-20241022">Claude 3.5 Sonnet</option>
          </select>
        </div>

        <div style={styles.section}>
          <label style={styles.label}>最大 Token 数</label>
          <input
            type="number"
            value={localSettings.maxTokens}
            onChange={(e) => setLocalSettings({ ...localSettings, maxTokens: parseInt(e.target.value) })}
            min={1024}
            max={200000}
            style={styles.input}
          />
        </div>

        <div style={styles.section}>
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={localSettings.autoConfirm}
              onChange={(e) => setLocalSettings({ ...localSettings, autoConfirm: e.target.checked })}
            />
            <span style={styles.checkboxText}>自动确认安全操作</span>
          </label>
        </div>

        <div style={styles.buttons}>
          <button onClick={handleUseDefault} style={styles.defaultButton}>
            使用默认配置
          </button>
          <button onClick={handleSave} style={styles.saveButton}>
            保存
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
  select: {
    width: '100%',
    padding: 8,
    backgroundColor: '#1e1e1e',
    border: '1px solid #444',
    borderRadius: 4,
    color: '#e5e5e5',
    fontSize: 14,
    boxSizing: 'border-box'
  },
  hint: {
    marginTop: 6,
    fontSize: 12,
    color: '#999'
  },
  link: {
    color: '#3b8eea',
    textDecoration: 'none'
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer'
  },
  checkboxText: {
    marginLeft: 8,
    fontSize: 14
  },
  buttons: {
    display: 'flex',
    gap: 12,
    marginTop: 24
  },
  defaultButton: {
    flex: 1,
    padding: 10,
    backgroundColor: '#2472c8',
    border: 'none',
    borderRadius: 4,
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  saveButton: {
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
