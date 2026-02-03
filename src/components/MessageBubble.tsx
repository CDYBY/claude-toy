// src/components/MessageBubble.tsx
// QQ风格的消息气泡组件

import React from 'react';
import type { Message } from '../types/claude';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  // 获取 uTools 用户头像
  const getUserAvatar = () => {
    try {
      // 尝试获取 uTools 用户信息
      if (typeof window !== 'undefined' && (window as any).utools) {
        const user = (window as any).utools.getUser?.();
        if (user && user.avatar) {
          return user.avatar;
        }
      }
    } catch (error) {
      console.log('Failed to get uTools user avatar:', error);
    }
    return null; // 返回 null 则使用默认图标
  };

  const userAvatar = getUserAvatar();

  // 处理消息内容
  const renderContent = () => {
    if (typeof message.content === 'string') {
      return renderTextContent(message.content);
    }

    // 处理结构化内容（包含工具调用等）
    if (Array.isArray(message.content)) {
      return message.content.map((block: any, index: number) => {
        if (block.type === 'text') {
          return <div key={index}>{renderTextContent(block.text)}</div>;
        }
        if (block.type === 'tool_use') {
          return (
            <div key={index} style={styles.toolUse}>
              <div style={styles.toolHeader}>
                🔧 调用工具: {block.name}
              </div>
              <pre style={styles.toolInput}>
                {JSON.stringify(block.input, null, 2)}
              </pre>
            </div>
          );
        }
        if (block.type === 'tool_result') {
          return (
            <div key={index} style={styles.toolResult}>
              <div style={styles.toolHeader}>
                ✅ 工具结果
              </div>
              <pre style={styles.toolOutput}>
                {block.content}
              </pre>
            </div>
          );
        }
        return null;
      });
    }

    return message.content;
  };

  // 渲染文本内容，支持代码块
  const renderTextContent = (text: string) => {
    // 简单的代码块检测（用```包裹的内容）
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      // 添加代码块之前的文本
      if (match.index > lastIndex) {
        parts.push(
          <span key={`text-${lastIndex}`}>
            {text.substring(lastIndex, match.index)}
          </span>
        );
      }

      // 添加代码块
      const language = match[1] || 'text';
      const code = match[2];
      parts.push(
        <div key={`code-${match.index}`} style={styles.codeBlock}>
          <div style={styles.codeHeader}>
            <span style={styles.codeLang}>{language}</span>
          </div>
          <pre style={styles.codeContent}>
            <code>{code}</code>
          </pre>
        </div>
      );

      lastIndex = match.index + match[0].length;
    }

    // 添加剩余文本
    if (lastIndex < text.length) {
      parts.push(
        <span key={`text-${lastIndex}`}>
          {text.substring(lastIndex)}
        </span>
      );
    }

    return parts.length > 0 ? parts : text;
  };

  return (
    <div style={{
      ...styles.messageContainer,
      ...(isUser ? styles.userContainer : styles.assistantContainer)
    }}>
      {/* AI头像（左侧） */}
      {!isUser && (
        <div style={styles.avatar}>
          {/* 使用更柔和的 SVG 图标 */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" fill="#E6F7FF" />
            <circle cx="9" cy="10" r="1.5" fill="#1890FF" />
            <circle cx="15" cy="10" r="1.5" fill="#1890FF" />
            <path d="M8 14C8 14 9.5 16 12 16C14.5 16 16 14 16 14" stroke="#1890FF" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      )}

      {/* 消息气泡 */}
      <div style={{
        ...styles.bubble,
        ...(isUser ? styles.userBubble : styles.assistantBubble)
      }}>
        <div style={styles.content}>
          {renderContent()}
        </div>
        {message.timestamp && (
          <div style={styles.timestamp}>
            {new Date(message.timestamp).toLocaleTimeString()}
          </div>
        )}
      </div>

      {/* 用户头像（右侧） */}
      {isUser && (
        <div style={styles.userAvatar}>
          {userAvatar ? (
            <img
              src={userAvatar}
              alt="User"
              style={styles.avatarImage}
            />
          ) : (
            <span style={styles.avatarText}>👤</span>
          )}
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  messageContainer: {
    display: 'flex',
    gap: '10px',
    maxWidth: '80%',
    wordBreak: 'break-word'
  },
  userContainer: {
    alignSelf: 'flex-end',
    flexDirection: 'row'  // 改为 row，这样头像在右边
  },
  assistantContainer: {
    alignSelf: 'flex-start',
    flexDirection: 'row'
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden',
    border: '1px solid #e5e5e5'
  },
  userAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden',
    border: '1px solid #e5e5e5'
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  avatarText: {
    fontSize: '20px'
  },
  bubble: {
    padding: '12px 16px',
    borderRadius: '12px',
    maxWidth: '100%',
    position: 'relative'
  },
  userBubble: {
    backgroundColor: '#1890ff',
    color: '#fff',
    borderTopRightRadius: '4px'
  },
  assistantBubble: {
    backgroundColor: '#fff',
    color: '#333',
    borderTopLeftRadius: '4px',
    border: '1px solid #e5e5e5'
  },
  content: {
    fontSize: 14,
    lineHeight: '1.6',
    whiteSpace: 'pre-wrap'
  },
  timestamp: {
    fontSize: 11,
    opacity: 0.6,
    marginTop: 4,
    textAlign: 'right'
  },
  toolUse: {
    marginTop: 8,
    padding: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 6,
    fontSize: 12
  },
  toolResult: {
    marginTop: 8,
    padding: 8,
    backgroundColor: 'rgba(0, 255, 0, 0.05)',
    borderRadius: 6,
    fontSize: 12
  },
  toolHeader: {
    fontWeight: 'bold',
    marginBottom: 4,
    fontSize: 12
  },
  toolInput: {
    fontSize: 11,
    margin: 0,
    padding: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    borderRadius: 4,
    overflow: 'auto',
    maxHeight: 200
  },
  toolOutput: {
    fontSize: 11,
    margin: 0,
    padding: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    borderRadius: 4,
    overflow: 'auto',
    maxHeight: 200
  },
  codeBlock: {
    marginTop: 8,
    marginBottom: 8,
    backgroundColor: '#f6f8fa',
    borderRadius: 6,
    overflow: 'hidden',
    border: '1px solid #e1e4e8'
  },
  codeHeader: {
    padding: '6px 12px',
    backgroundColor: '#e1e4e8',
    fontSize: 12,
    fontWeight: 500,
    borderBottom: '1px solid #d0d7de'
  },
  codeLang: {
    color: '#586069'
  },
  codeContent: {
    margin: 0,
    padding: 12,
    fontSize: 13,
    lineHeight: 1.5,
    overflow: 'auto',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace'
  }
};
