// src/components/Terminal.tsx
// 终端组件 - 基于 xterm.js

import React, { useEffect, useRef } from 'react';
import { Terminal as XTerm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { useSessionStore } from '../stores/sessionStore';
import { useTerminalStore } from '../stores/terminalStore';
import { useSettingsStore } from '../stores/settingsStore';
import 'xterm/css/xterm.css';

export const Terminal: React.FC = () => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const inputBufferRef = useRef<string>('');

  const currentSession = useSessionStore((state) => state.getCurrentSession());
  const addMessage = useSessionStore((state) => state.addMessage);
  const { isLoading, setLoading, requestConfirmation } = useTerminalStore();
  const settings = useSettingsStore((state) => state.settings);

  useEffect(() => {
    if (!terminalRef.current || xtermRef.current) return;

    const xterm = new XTerm({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'Consolas, Courier New, monospace',
      allowTransparency: false,
      // 启用文本选择和复制
      scrollback: 10000,
      convertEol: true,
      // 允许选择文本
      theme: {
        background: '#1e1e1e',
        foreground: '#d4d4d4',
        cursor: '#d4d4d4',
        black: '#000000',
        red: '#cd3131',
        green: '#0dbc79',
        yellow: '#e5e510',
        blue: '#2472c8',
        magenta: '#bc3fbc',
        cyan: '#11a8cd',
        white: '#e5e5e5',
        brightBlack: '#666666',
        brightRed: '#f14c4c',
        brightGreen: '#23d18b',
        brightYellow: '#f5f543',
        brightBlue: '#3b8eea',
        brightMagenta: '#d670d6',
        brightCyan: '#29b8db',
        brightWhite: '#e5e5e5'
      }
    });

    const fitAddon = new FitAddon();
    xterm.loadAddon(fitAddon);

    xterm.open(terminalRef.current);
    fitAddon.fit();

    xtermRef.current = xterm;
    fitAddonRef.current = fitAddon;

    xterm.writeln('\x1b[1;32mClaude Code - AI \u7F16\u7A0B\u52A9\u624B\x1b[0m');
    xterm.writeln('\u8F93\u5165\u6D88\u606F\u5E76\u6309 Enter \u4E0E Claude \u5BF9\u8BDD\n');

    if (currentSession) {
      xterm.writeln(`\x1b[1;36m\u4F1A\u8BDD: ${currentSession.name}\x1b[0m`);
      xterm.writeln(`\x1b[1;36m\u5DE5\u4F5C\u76EE\u5F55: ${currentSession.workingDirectory}\x1b[0m\n`);
    }

    writePrompt(xterm);

    xterm.onData((data) => {
      handleTerminalInput(xterm, data);
    });

    // 添加复制功能支持
    terminalRef.current.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const selection = xterm.getSelection();
      if (selection) {
        navigator.clipboard.writeText(selection);
      }
    });

    // Ctrl+C 复制（当有选中文本时）
    xterm.attachCustomKeyEventHandler((event) => {
      // 如果是 Ctrl+C 且有选中文本，则复制
      if (event.ctrlKey && event.key === 'c' && xterm.hasSelection()) {
        const selection = xterm.getSelection();
        if (selection) {
          navigator.clipboard.writeText(selection);
          return false; // 阻止默认行为
        }
      }
      return true; // 允许其他按键正常处理
    });

    const handleResize = () => {
      fitAddon.fit();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      xterm.dispose();
    };
  }, []);

  useEffect(() => {
    if (xtermRef.current && currentSession) {
      const xterm = xtermRef.current;
      xterm.clear();
      xterm.writeln('\x1b[1;32mClaude Code - AI \u7F16\u7A0B\u52A9\u624B\x1b[0m');
      xterm.writeln(`\x1b[1;36m\u4F1A\u8BDD: ${currentSession.name}\x1b[0m`);
      xterm.writeln(`\x1b[1;36m\u5DE5\u4F5C\u76EE\u5F55: ${currentSession.workingDirectory}\x1b[0m\n`);

      currentSession.messages.forEach((message) => {
        if (message.role === 'user') {
          xterm.writeln(`\x1b[1;33m\u4F60:\x1b[0m ${typeof message.content === 'string' ? message.content : '[\u590D\u6742\u5185\u5BB9]'}`);
        } else {
          const text = typeof message.content === 'string'
            ? message.content
            : message.content.find((block: any) => block.type === 'text')?.text || '[\u65E0\u6587\u672C]';
          xterm.writeln(`\x1b[1;34mClaude:\x1b[0m ${text}`);
        }
      });

      writePrompt(xterm);
    }
  }, [currentSession?.id]);

  const writePrompt = (xterm: XTerm) => {
    xterm.write('\r\n\x1b[1;32m>\x1b[0m ');
  };

  // 清理文本，移除可能导致 xterm 解析错误的字符和转义序列
  const sanitizeText = (text: string): string => {
    if (!text) return '';

    // 1. 移除所有 ANSI 转义序列 (ESC[...)
    let cleaned = text.replace(/\x1b\[[0-9;]*[a-zA-Z]/g, '');

    // 2. 移除其他 ESC 序列
    cleaned = cleaned.replace(/\x1b[^[]./g, '');

    // 3. 移除其他控制字符，但保留换行、回车、制表符
    cleaned = cleaned.replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, '');

    return cleaned;
  };

  const handleTerminalInput = (xterm: XTerm, data: string) => {
    if (isLoading) return;

    if (data === '\r') {
      const input = inputBufferRef.current.trim();
      inputBufferRef.current = '';

      if (input) {
        xterm.writeln('');
        handleCommand(xterm, input);
      } else {
        writePrompt(xterm);
      }
    } else if (data === '\x7f') {
      // Backspace
      if (inputBufferRef.current.length > 0) {
        // 删除最后一个字符（处理多字节字符）
        const lastChar = inputBufferRef.current.slice(-1);
        inputBufferRef.current = inputBufferRef.current.slice(0, -1);

        // 在终端上删除字符
        if (lastChar.charCodeAt(0) > 127) {
          // 中文字符，需要删除两个显示位置
          xterm.write('\b \b\b \b');
        } else {
          xterm.write('\b \b');
        }
      }
    } else if (data === '\x03') {
      // Ctrl+C
      xterm.writeln('^C');
      inputBufferRef.current = '';
      window.claudeCodeAPI.abortCurrentRequest();
      setLoading(false);
      writePrompt(xterm);
    } else {
      // 处理所有可打印字符，包括中文
      inputBufferRef.current += data;
      xterm.write(data);
    }
  };

  const handleCommand = async (xterm: XTerm, input: string) => {
    if (!currentSession) {
      xterm.writeln('\x1b[1;31m\u9519\u8BEF: \u6CA1\u6709\u6D3B\u52A8\u4F1A\u8BDD\u3002\u8BF7\u5148\u521B\u5EFA\u4E00\u4E2A\u4F1A\u8BDD\u3002\x1b[0m');
      writePrompt(xterm);
      return;
    }

    xterm.writeln(`\x1b[1;33m\u4F60:\x1b[0m ${input}`);

    // 构建包含新消息的数组
    const userMessage = {
      role: 'user' as const,
      content: input
    };

    const allMessages = [...currentSession.messages, userMessage];

    // 添加到会话历史
    addMessage(userMessage);

    setLoading(true);

    let assistantContent: any[] = [];
    let currentText = '';  // 保存原始文本用于 API
    let displayText = '';  // 保存清理后的文本用于显示

    try {
      await window.claudeCodeAPI.sendMessage({
        messages: allMessages,
        model: settings.model,
        max_tokens: settings.maxTokens,

        onStream: (event: any) => {
          if (event.type === 'text_delta') {
            const cleanText = sanitizeText(event.delta);
            currentText += event.delta;  // 保存原始文本
            displayText += cleanText;    // 保存清理后的文本
            xterm.write(cleanText);      // 显示清理后的文本
          } else if (event.type === 'content_block_start') {
            if (event.content_block.type === 'text') {
              if (assistantContent.length === 0) {
                xterm.write('\r\n\x1b[1;34mClaude:\x1b[0m ');
              }
              assistantContent.push({ type: 'text', text: '' });
            } else if (event.content_block.type === 'tool_use') {
              assistantContent.push(event.content_block);
            }
          }
        },

        onToolUse: (event: any) => {
          if (event.type === 'tool_start') {
            xterm.writeln(`\r\n\x1b[1;35m[\u5DE5\u5177: ${event.tool}]\x1b[0m`);
          } else if (event.type === 'tool_complete') {
            xterm.writeln(`\x1b[1;32m[\u5DE5\u5177\u5B8C\u6210]\x1b[0m`);
          } else if (event.type === 'tool_error') {
            xterm.writeln(`\x1b[1;31m[\u5DE5\u5177\u9519\u8BEF: ${event.error}]\x1b[0m`);
          }
        },

        onComplete: (response: any) => {
          if (currentText) {
            assistantContent[0] = { type: 'text', text: currentText };
          }

          addMessage({
            role: 'assistant',
            content: assistantContent.length > 0 ? assistantContent : response.content
          });

          setLoading(false);
          writePrompt(xterm);
        },

        onError: (error: Error) => {
          xterm.writeln(`\r\n\x1b[1;31m\u9519\u8BEF: ${error.message}\x1b[0m`);
          setLoading(false);
          writePrompt(xterm);
        },

        requestConfirmation: async (confirmation: any) => {
          xterm.writeln(`\r\n\x1b[1;33m[\u9700\u8981\u786E\u8BA4]\x1b[0m`);
          xterm.writeln(confirmation.message);
          return await requestConfirmation(confirmation.message);
        }
      });
    } catch (error: any) {
      xterm.writeln(`\r\n\x1b[1;31m\u9519\u8BEF: ${error.message}\x1b[0m`);
      setLoading(false);
      writePrompt(xterm);
    }
  };

  return (
    <div
      ref={terminalRef}
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#1e1e1e'
      }}
    />
  );
};
