// src/components/ModelSelector.tsx
// 模型选择器组件

import React from 'react';

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
}

const AVAILABLE_MODELS = [
  { id: 'claude-sonnet-4-5-20250929', name: 'Claude 4.5 Sonnet', description: '最新旗舰模型，平衡性能与速度' },
  { id: 'claude-opus-4-5-20251101', name: 'Claude 4.5 Opus', description: '最强大的模型，适合复杂任务' },
  { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', description: '高性能模型' },
  { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', description: '上一代最强模型' }
];

export const ModelSelector: React.FC<ModelSelectorProps> = ({ selectedModel, onModelChange }) => {
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>选择模型</h3>
      </div>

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
            <div style={styles.modelHeader}>
              <span style={styles.modelName}>{model.name}</span>
              {selectedModel === model.id && (
                <span style={styles.activeIndicator}>✓</span>
              )}
            </div>
            <div style={styles.modelDescription}>{model.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: '#fff',
    borderLeft: '1px solid #e0e0e0'
  },
  header: {
    padding: '16px',
    borderBottom: '1px solid #e0e0e0'
  },
  title: {
    margin: 0,
    fontSize: 14,
    fontWeight: 600,
    color: '#333'
  },
  modelList: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px'
  },
  modelItem: {
    padding: '12px',
    marginBottom: '8px',
    borderRadius: '8px',
    backgroundColor: '#f9f9f9',
    cursor: 'pointer',
    transition: 'all 0.2s',
    border: '2px solid transparent'
  },
  modelItemActive: {
    backgroundColor: '#e6f7ff',
    borderColor: '#1890ff'
  },
  modelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px'
  },
  modelName: {
    fontSize: 13,
    fontWeight: 600,
    color: '#333'
  },
  activeIndicator: {
    color: '#1890ff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  modelDescription: {
    fontSize: 11,
    color: '#666',
    lineHeight: 1.4
  }
};
