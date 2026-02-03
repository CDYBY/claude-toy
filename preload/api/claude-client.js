// preload/api/claude-client.js
// Anthropic API 客户端 - 使用 Node.js https 模块调用 API

const https = require('https');

class ClaudeClient {
  constructor(apiKey, apiUrl = 'https://api.anthropic.com') {
    this.apiKey = apiKey;
    // 从 URL 中提取 hostname 和 path
    const url = new URL(apiUrl);
    this.hostname = url.hostname;
    this.basePath = url.pathname === '/' ? '' : url.pathname;
    this.protocol = url.protocol === 'https:' ? https : require('http');
    this.apiVersion = '2023-06-01';
  }

  /**
   * 流式调用 Claude API
   * @param {Object} options - API 请求选项
   * @param {Function} onChunk - 处理数据块回调
   * @param {Function} onComplete - 完成回调
   * @param {Function} onError - 错误回调
   * @returns {Object} - { abort: Function } 用于中断请求
   */
  streamMessages(options, onChunk, onComplete, onError) {
    const requestBody = {
      model: options.model || 'claude-sonnet-4-5-20250929',
      max_tokens: options.max_tokens || 8192,
      messages: options.messages,
      stream: true
    };

    // 只在提供了 system 且不为空时才添加
    if (options.system && options.system.trim()) {
      requestBody.system = options.system;
    }

    // 只在提供了 tools 时才添加
    if (options.tools && options.tools.length > 0) {
      requestBody.tools = options.tools;
    }

    const requestData = JSON.stringify(requestBody);

    const requestOptions = {
      hostname: this.hostname,
      path: `${this.basePath}/v1/messages`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(requestData),
        'x-api-key': this.apiKey,
        'anthropic-version': this.apiVersion
      }
    };

    let aborted = false;
    let buffer = '';

    const req = this.protocol.request(requestOptions, (res) => {
      if (res.statusCode !== 200) {
        let errorData = '';
        res.on('data', (chunk) => {
          errorData += chunk.toString();
        });
        res.on('end', () => {
          try {
            const error = JSON.parse(errorData);
            onError(new Error(error.error?.message || `HTTP ${res.statusCode}`));
          } catch (e) {
            onError(new Error(`HTTP ${res.statusCode}: ${errorData}`));
          }
        });
        return;
      }

      res.setEncoding('utf8');

      res.on('data', (chunk) => {
        if (aborted) return;

        buffer += chunk;
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim() || line.startsWith(':')) continue;

          if (line.startsWith('data: ')) {
            const data = line.slice(6);

            if (data === '[DONE]') {
              continue;
            }

            try {
              const event = JSON.parse(data);
              onChunk(event);
            } catch (e) {
              console.error('Failed to parse SSE data:', data, e);
            }
          }
        }
      });

      res.on('end', () => {
        if (!aborted) {
          onComplete();
        }
      });

      res.on('error', (err) => {
        if (!aborted) {
          onError(err);
        }
      });
    });

    req.on('error', (err) => {
      if (!aborted) {
        onError(err);
      }
    });

    req.write(requestData);
    req.end();

    return {
      abort: () => {
        aborted = true;
        req.destroy();
      }
    };
  }

  /**
   * 非流式调用（用于简单场景）
   */
  async sendMessage(options) {
    return new Promise((resolve, reject) => {
      let response = null;
      let currentContent = [];

      this.streamMessages(
        options,
        (event) => {
          if (event.type === 'message_start') {
            response = event.message;
          } else if (event.type === 'content_block_start') {
            currentContent.push(event.content_block);
          } else if (event.type === 'content_block_delta') {
            const lastBlock = currentContent[currentContent.length - 1];
            if (lastBlock) {
              if (event.delta.type === 'text_delta') {
                lastBlock.text = (lastBlock.text || '') + event.delta.text;
              } else if (event.delta.type === 'input_json_delta') {
                lastBlock.input = (lastBlock.input || '') + event.delta.partial_json;
              }
            }
          } else if (event.type === 'message_delta') {
            if (event.delta.stop_reason) {
              response.stop_reason = event.delta.stop_reason;
            }
            if (event.usage) {
              response.usage = { ...response.usage, ...event.usage };
            }
          }
        },
        () => {
          response.content = currentContent;
          resolve(response);
        },
        reject
      );
    });
  }
}

module.exports = ClaudeClient;
