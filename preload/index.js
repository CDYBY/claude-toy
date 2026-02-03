// preload/index.js
// Preload 主入口 - 暴露 Node.js 能力给前端

const ClaudeClient = require('./api/claude-client');
const ToolRegistry = require('./tools/index');
const StorageManager = require('./config/storage');
const { isBlockedCommand } = require('./security/sandbox');

// 初始化管理器
const storage = new StorageManager();

// 当前状态
let currentClient = null;
let currentToolRegistry = null;
let currentAbortController = null;

/**
 * 初始化 Claude 客户端
 */
function initializeClient() {
  const apiKey = storage.getApiKey();
  const apiUrl = storage.getApiUrl();
  if (!apiKey) {
    throw new Error('API Key not configured. Please set it in settings.');
  }
  currentClient = new ClaudeClient(apiKey, apiUrl);
  return currentClient;
}

/**
 * 初始化工具注册中心
 */
function initializeToolRegistry(workingDirectory) {
  if (!workingDirectory) {
    throw new Error('Working directory not set.');
  }
  currentToolRegistry = new ToolRegistry(workingDirectory);
  return currentToolRegistry;
}

/**
 * 发送消息到 Claude
 */
async function sendMessage(options) {
  const client = currentClient || initializeClient();
  const toolRegistry = currentToolRegistry;

  const messages = options.messages;
  // 默认不使用 system prompt，除非明确提供
  const systemPrompt = options.system || '';

  let allMessages = [...messages];
  const maxIterations = 50;
  let iteration = 0;

  const onStream = options.onStream || (() => {});
  const onToolUse = options.onToolUse || (() => {});
  const onComplete = options.onComplete || (() => {});
  const onError = options.onError || (() => {});

  async function conversationLoop() {
    if (iteration >= maxIterations) {
      onError(new Error('Max iterations reached'));
      return;
    }
    iteration++;

    const response = await new Promise((resolve, reject) => {
      let messageData = {
        id: '',
        role: 'assistant',
        content: [],
        stop_reason: null,
        usage: {}
      };

      let currentContentBlock = null;

      currentAbortController = client.streamMessages(
        {
          model: options.model || 'claude-sonnet-4-5-20250929',
          max_tokens: options.max_tokens || 8192,
          messages: allMessages,
          system: systemPrompt,
          tools: toolRegistry ? toolRegistry.getToolDefinitions() : undefined
        },
        (event) => {
          if (event.type === 'message_start') {
            messageData.id = event.message.id;
            messageData.role = event.message.role;
            messageData.usage = event.message.usage;
            onStream({ type: 'message_start', message: event.message });
          } else if (event.type === 'content_block_start') {
            currentContentBlock = { ...event.content_block };
            messageData.content.push(currentContentBlock);
            onStream({ type: 'content_block_start', index: event.index, content_block: currentContentBlock });
          } else if (event.type === 'content_block_delta') {
            if (event.delta.type === 'text_delta') {
              currentContentBlock.text = (currentContentBlock.text || '') + event.delta.text;
              onStream({ type: 'text_delta', delta: event.delta.text });
            } else if (event.delta.type === 'input_json_delta') {
              currentContentBlock.input = (currentContentBlock.input || '') + event.delta.partial_json;
            }
          } else if (event.type === 'content_block_stop') {
            if (currentContentBlock && currentContentBlock.type === 'tool_use' && typeof currentContentBlock.input === 'string') {
              try {
                currentContentBlock.input = JSON.parse(currentContentBlock.input);
              } catch (e) {
                console.error('Failed to parse tool input JSON:', e);
              }
            }
            onStream({ type: 'content_block_stop', index: event.index });
          } else if (event.type === 'message_delta') {
            if (event.delta.stop_reason) {
              messageData.stop_reason = event.delta.stop_reason;
            }
            if (event.usage) {
              messageData.usage = { ...messageData.usage, ...event.usage };
            }
            onStream({ type: 'message_delta', delta: event.delta, usage: event.usage });
          } else if (event.type === 'message_stop') {
            onStream({ type: 'message_stop' });
          }
        },
        () => resolve(messageData),
        reject
      );
    });

    allMessages.push(response);

    if (response.stop_reason === 'tool_use') {
      const toolUses = response.content.filter(block => block.type === 'tool_use');

      const toolResults = [];
      for (const toolUse of toolUses) {
        onToolUse({
          type: 'tool_start',
          tool: toolUse.name,
          input: toolUse.input
        });

        try {
          const confirmation = toolRegistry.needsConfirmation(toolUse.name, toolUse.input);
          if (confirmation.needs) {
            const userConfirmed = await options.requestConfirmation(confirmation);
            if (!userConfirmed) {
              toolResults.push({
                type: 'tool_result',
                tool_use_id: toolUse.id,
                content: 'Operation cancelled by user.',
                is_error: true
              });
              onToolUse({
                type: 'tool_error',
                tool: toolUse.name,
                error: 'User cancelled operation'
              });
              continue;
            }
          }

          if (toolUse.name === 'Bash' && isBlockedCommand(toolUse.input.command)) {
            toolResults.push({
              type: 'tool_result',
              tool_use_id: toolUse.id,
              content: 'Command blocked for security reasons.',
              is_error: true
            });
            onToolUse({
              type: 'tool_error',
              tool: toolUse.name,
              error: 'Command blocked'
            });
            continue;
          }

          const result = await toolRegistry.executeTool(toolUse.name, toolUse.input);

          if (result.type === 'error') {
            toolResults.push({
              type: 'tool_result',
              tool_use_id: toolUse.id,
              content: result.error,
              is_error: true
            });
            onToolUse({
              type: 'tool_error',
              tool: toolUse.name,
              error: result.error
            });
          } else {
            toolResults.push({
              type: 'tool_result',
              tool_use_id: toolUse.id,
              content: result.text
            });
            onToolUse({
              type: 'tool_complete',
              tool: toolUse.name,
              result: result.text
            });
          }
        } catch (error) {
          toolResults.push({
            type: 'tool_result',
            tool_use_id: toolUse.id,
            content: error.message,
            is_error: true
          });
          onToolUse({
            type: 'tool_error',
            tool: toolUse.name,
            error: error.message
          });
        }
      }

      allMessages.push({
        role: 'user',
        content: toolResults
      });

      await conversationLoop();
    } else {
      onComplete(response);
    }
  }

  try {
    await conversationLoop();
  } catch (error) {
    onError(error);
  }
}

/**
 * 中断当前请求
 */
function abortCurrentRequest() {
  if (currentAbortController) {
    currentAbortController.abort();
    currentAbortController = null;
  }
}

/**
 * 选择工作目录
 */
function selectWorkingDirectory() {
  const result = utools.showOpenDialog({
    properties: ['openDirectory']
  });
  return result && result.length > 0 ? result[0] : null;
}

/**
 * 选择文件
 */
function selectFile() {
  const result = utools.showOpenDialog({
    properties: ['openFile']
  });
  return result && result.length > 0 ? result[0] : null;
}

/**
 * 获取默认系统提示
 */
function getDefaultSystemPrompt() {
  return `You are Claude Code, an AI programming assistant. You help users with:
- Writing, reading, and editing code files
- Executing shell commands
- Analyzing projects and code structure
- Debugging and problem-solving
- Answering programming questions

Always be concise, accurate, and helpful. Use the provided tools to interact with the file system and execute commands.`;
}

// 暴露 API 给前端
window.claudeCodeAPI = {
  // Storage
  storage: {
    getApiKey: () => storage.getApiKey(),
    setApiKey: (key) => storage.setApiKey(key),
    getApiUrl: () => storage.getApiUrl(),
    setApiUrl: (url) => storage.setApiUrl(url),
    getSessions: () => storage.getSessions(),
    setSessions: (sessions) => storage.setSessions(sessions),
    getCurrentSessionId: () => storage.getCurrentSessionId(),
    setCurrentSessionId: (id) => storage.setCurrentSessionId(id),
    getSettings: () => storage.getSettings(),
    setSettings: (settings) => storage.setSettings(settings),
    clearAll: () => storage.clearAll()
  },

  // Client
  initializeClient: () => {
    try {
      initializeClient();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  initializeToolRegistry: (workingDir) => {
    try {
      initializeToolRegistry(workingDir);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  sendMessage,
  abortCurrentRequest,

  // File system
  selectWorkingDirectory,
  selectFile,

  // Utilities
  getDefaultSystemPrompt
};
