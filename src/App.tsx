// src/App.tsx
// 主应用组件 - QQ风格三栏布局

import React, { useEffect, useState } from 'react';
import { ResizableLayout } from './components/ResizableLayout';
import { CombinedSidebar } from './components/CombinedSidebar';
import { ChatWindow } from './components/ChatWindow';
import { Settings } from './components/Settings';
import { NewSessionDialog } from './components/NewSessionDialog';
import { ConfirmDialog } from './components/ConfirmDialog';
import { useSessionStore } from './stores/sessionStore';
import { useSettingsStore } from './stores/settingsStore';
import type { Message } from './types/claude';

const App: React.FC = () => {
  const [showSettings, setShowSettings] = useState(false);
  const [showNewSession, setShowNewSession] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const { loadSessions, getCurrentSession, addMessage } = useSessionStore();
  const { loadSettings, model, setModel } = useSettingsStore();
  const currentSession = getCurrentSession();

  useEffect(() => {
    loadSettings();
    loadSessions();

    const result = window.claudeCodeAPI.initializeClient();
    if (!result.success) {
      console.error('Failed to initialize client:', result.error);
    }

    // 初始化工作目录
    if (currentSession?.workingDirectory) {
      try {
        window.claudeCodeAPI.initializeToolRegistry(currentSession.workingDirectory);
      } catch (error) {
        console.error('Failed to initialize tools:', error);
      }
    }
  }, []);

  // 当会话切换时，重新初始化工具
  useEffect(() => {
    if (currentSession?.workingDirectory) {
      try {
        window.claudeCodeAPI.initializeToolRegistry(currentSession.workingDirectory);
      } catch (error) {
        console.error('Failed to initialize tools:', error);
      }
    }
  }, [currentSession?.id]);

  const handleSendMessage = async (content: string) => {
    if (!currentSession) {
      alert('请先创建一个会话');
      return;
    }

    setIsProcessing(true);

    // 添加用户消息
    const userMessage: Message = {
      role: 'user',
      content,
      timestamp: Date.now()
    };
    addMessage(userMessage);

    try {
      let assistantMessage: Message = {
        role: 'assistant',
        content: '',
        timestamp: Date.now()
      };

      const allMessages = [...currentSession.messages, userMessage];

      await window.claudeCodeAPI.sendMessage({
        messages: allMessages.map(m => ({
          role: m.role,
          content: m.content
        })),
        model: model || 'claude-sonnet-4-5-20250929',
        onStream: (event: any) => {
          if (event.type === 'text_delta') {
            assistantMessage.content += event.delta;
            // 实时更新UI（这里简化处理，实际可以用状态管理）
          } else if (event.type === 'content_block_start') {
            if (event.content_block.type === 'tool_use') {
              // 工具调用开始
              console.log('Tool use started:', event.content_block);
            }
          }
        },
        onToolUse: (event: any) => {
          console.log('Tool event:', event);
        },
        onComplete: (response: any) => {
          // 将完整的响应添加到消息中
          if (response.content) {
            assistantMessage.content = response.content;
            addMessage(assistantMessage);
          }
          setIsProcessing(false);
        },
        onError: (error: Error) => {
          console.error('Chat error:', error);
          assistantMessage.content = `错误: ${error.message}`;
          addMessage(assistantMessage);
          setIsProcessing(false);
        }
      });
    } catch (error: any) {
      console.error('Failed to send message:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: `发送消息失败: ${error.message}`,
        timestamp: Date.now()
      };
      addMessage(errorMessage);
      setIsProcessing(false);
    }
  };

  const needsSetup = !currentSession;

  return (
    <div style={styles.container}>
      <ResizableLayout
        sidebar={
          <CombinedSidebar
            selectedModel={model || 'claude-sonnet-4-5-20250929'}
            onModelChange={(newModel) => setModel(newModel)}
            onOpenSettings={() => setShowSettings(true)}
            onNewSession={() => setShowNewSession(true)}
          />
        }
        mainPanel={
          needsSetup ? (
            <div style={styles.welcome}>
              <div style={styles.welcomeContent}>
                <h1 style={styles.welcomeTitle}>👋 欢迎使用 Claude Code</h1>
                <p style={styles.welcomeText}>
                  一个集成了 Claude AI 的智能编程助手
                </p>
                <div style={styles.welcomeSteps}>
                  <div style={styles.step}>
                    <span style={styles.stepNumber}>1</span>
                    <span style={styles.stepText}>点击左侧"新建会话"</span>
                  </div>
                  <div style={styles.step}>
                    <span style={styles.stepNumber}>2</span>
                    <span style={styles.stepText}>选择工作目录</span>
                  </div>
                  <div style={styles.step}>
                    <span style={styles.stepNumber}>3</span>
                    <span style={styles.stepText}>开始对话</span>
                  </div>
                </div>
                <button
                  style={styles.startButton}
                  onClick={() => setShowNewSession(true)}
                >
                  立即开始
                </button>
              </div>
            </div>
          ) : (
            <ChatWindow
              messages={currentSession.messages}
              onSendMessage={handleSendMessage}
              isProcessing={isProcessing}
            />
          )
        }
      />

      {/* 对话框 */}
      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
      {showNewSession && <NewSessionDialog onClose={() => setShowNewSession(false)} />}
      <ConfirmDialog />
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: '100%',
    height: '100vh',
    backgroundColor: '#fff',
    overflow: 'hidden'
  },
  welcome: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    backgroundColor: '#fafafa'
  },
  welcomeContent: {
    textAlign: 'center',
    maxWidth: '500px',
    padding: '40px'
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '16px'
  },
  welcomeText: {
    fontSize: 16,
    color: '#666',
    marginBottom: '40px'
  },
  welcomeSteps: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '40px',
    textAlign: 'left'
  },
  step: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  stepNumber: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#1890ff',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
    fontWeight: 'bold',
    flexShrink: 0
  },
  stepText: {
    fontSize: 14,
    color: '#333'
  },
  startButton: {
    padding: '12px 32px',
    backgroundColor: '#1890ff',
    color: '#fff',
    border: 'none',
    borderRadius: '24px',
    fontSize: 16,
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  }
};

export default App;
