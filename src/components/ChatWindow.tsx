// src/components/ChatWindow.tsx
// QQ风格的聊天窗口组件

import React, { useState, useRef, useEffect } from 'react';
import { MessageBubble } from './MessageBubble';
import type { Message } from '../types/claude';

interface ChatWindowProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  isProcessing: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages, onSendMessage, isProcessing }) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 自动调整输入框高度
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [inputValue]);

  const handleSend = () => {
    if (inputValue.trim() && !isProcessing) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={styles.container}>
      {/* 消息展示区域 */}
      <div style={styles.messagesArea}>
        <div style={styles.messagesList}>
          {messages.map((message, index) => (
            <MessageBubble key={index} message={message} />
          ))}
          {isProcessing && (
            <div style={styles.typingIndicator}>
              <span style={styles.dot}></span>
              <span style={styles.dot}></span>
              <span style={styles.dot}></span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 输入区域 */}
      <div style={styles.inputArea}>
        <textarea
          ref={textareaRef}
          style={styles.textarea}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入消息... (Enter发送，Shift+Enter换行)"
          disabled={isProcessing}
          rows={1}
        />
        <button
          style={{
            ...styles.sendButton,
            ...(isProcessing || !inputValue.trim() ? styles.sendButtonDisabled : {})
          }}
          onClick={handleSend}
          disabled={isProcessing || !inputValue.trim()}
        >
          发送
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
    backgroundColor: '#f5f5f5'
  },
  messagesArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px',
    backgroundColor: '#f5f5f5'
  },
  messagesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  typingIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '12px 16px',
    maxWidth: '60px',
    backgroundColor: '#e5e5e5',
    borderRadius: '18px',
    alignSelf: 'flex-start'
  },
  dot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#999',
    animation: 'typing 1.4s infinite'
  },
  inputArea: {
    display: 'flex',
    gap: '12px',
    padding: '16px 20px',
    backgroundColor: '#fff',
    borderTop: '1px solid #e0e0e0',
    alignItems: 'flex-end'
  },
  textarea: {
    flex: 1,
    padding: '10px 16px',
    fontSize: 14,
    border: '1px solid #ddd',
    borderRadius: '20px',
    outline: 'none',
    resize: 'none',
    maxHeight: '120px',
    minHeight: '40px',
    lineHeight: '20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  sendButton: {
    padding: '10px 24px',
    backgroundColor: '#1890ff',
    color: '#fff',
    border: 'none',
    borderRadius: '20px',
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    whiteSpace: 'nowrap'
  },
  sendButtonDisabled: {
    backgroundColor: '#d9d9d9',
    cursor: 'not-allowed'
  }
};

// 添加动画样式（通过全局CSS或style标签）
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes typing {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-10px); }
    }

    @keyframes typing {
      0%, 60%, 100% { opacity: 0.3; }
      30% { opacity: 1; }
    }

    .typing-dot:nth-child(1) { animation-delay: 0s; }
    .typing-dot:nth-child(2) { animation-delay: 0.2s; }
    .typing-dot:nth-child(3) { animation-delay: 0.4s; }
  `;
  document.head.appendChild(styleSheet);
}
