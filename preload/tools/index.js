// preload/tools/index.js
// 工具注册中心 - 管理所有工具的定义和执行

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { checkPathSafety, requiresConfirmation } = require('../security/sandbox');

class ToolRegistry {
  constructor(workingDirectory) {
    this.workingDirectory = workingDirectory;
  }

  /**
   * 获取所有工具的定义（供 Claude API 使用）
   */
  getToolDefinitions() {
    return [
      {
        name: 'Read',
        description: 'Reads a file from the local filesystem. Supports pagination with offset and limit.',
        input_schema: {
          type: 'object',
          properties: {
            file_path: {
              type: 'string',
              description: 'The absolute path to the file to read'
            },
            offset: {
              type: 'number',
              description: 'The line number to start reading from (optional)'
            },
            limit: {
              type: 'number',
              description: 'The number of lines to read (optional)'
            }
          },
          required: ['file_path']
        }
      },
      {
        name: 'Write',
        description: 'Writes a file to the local filesystem. Overwrites existing files.',
        input_schema: {
          type: 'object',
          properties: {
            file_path: {
              type: 'string',
              description: 'The absolute path to the file to write'
            },
            content: {
              type: 'string',
              description: 'The content to write to the file'
            }
          },
          required: ['file_path', 'content']
        }
      },
      {
        name: 'Edit',
        description: 'Performs exact string replacements in files.',
        input_schema: {
          type: 'object',
          properties: {
            file_path: {
              type: 'string',
              description: 'The absolute path to the file to modify'
            },
            old_string: {
              type: 'string',
              description: 'The exact text to replace'
            },
            new_string: {
              type: 'string',
              description: 'The text to replace it with'
            },
            replace_all: {
              type: 'boolean',
              description: 'Replace all occurrences (default: false)'
            }
          },
          required: ['file_path', 'old_string', 'new_string']
        }
      },
      {
        name: 'Bash',
        description: 'Executes a bash command with optional timeout.',
        input_schema: {
          type: 'object',
          properties: {
            command: {
              type: 'string',
              description: 'The command to execute'
            },
            description: {
              type: 'string',
              description: 'Description of what this command does'
            },
            timeout: {
              type: 'number',
              description: 'Timeout in milliseconds (max 600000)'
            }
          },
          required: ['command']
        }
      },
      {
        name: 'Grep',
        description: 'Searches for patterns in files using regex.',
        input_schema: {
          type: 'object',
          properties: {
            pattern: {
              type: 'string',
              description: 'The regex pattern to search for'
            },
            path: {
              type: 'string',
              description: 'File or directory to search in (defaults to working directory)'
            },
            glob: {
              type: 'string',
              description: 'Glob pattern to filter files (e.g., "*.js")'
            },
            output_mode: {
              type: 'string',
              enum: ['content', 'files_with_matches', 'count'],
              description: 'Output mode (default: files_with_matches)'
            }
          },
          required: ['pattern']
        }
      },
      {
        name: 'Glob',
        description: 'Fast file pattern matching tool.',
        input_schema: {
          type: 'object',
          properties: {
            pattern: {
              type: 'string',
              description: 'The glob pattern to match files against'
            },
            path: {
              type: 'string',
              description: 'The directory to search in (defaults to working directory)'
            }
          },
          required: ['pattern']
        }
      }
    ];
  }

  /**
   * 执行工具调用
   */
  async executeTool(name, params) {
    try {
      switch (name) {
        case 'Read':
          return await this.toolRead(params);
        case 'Write':
          return await this.toolWrite(params);
        case 'Edit':
          return await this.toolEdit(params);
        case 'Bash':
          return await this.toolBash(params);
        case 'Grep':
          return await this.toolGrep(params);
        case 'Glob':
          return await this.toolGlob(params);
        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    } catch (error) {
      return {
        type: 'error',
        error: error.message
      };
    }
  }

  /**
   * 检查工具是否需要用户确认
   */
  needsConfirmation(name, params) {
    return requiresConfirmation(name, params);
  }

  // ==================== 工具实现 ====================

  async toolRead({ file_path, offset, limit }) {
    const safePath = this.resolvePath(file_path);
    checkPathSafety(safePath, this.workingDirectory);

    if (!fs.existsSync(safePath)) {
      throw new Error(`File not found: ${file_path}`);
    }

    const stats = fs.statSync(safePath);
    if (stats.size > 10 * 1024 * 1024) {
      throw new Error('File too large (>10MB). Use offset and limit parameters or command-line tools.');
    }

    const content = fs.readFileSync(safePath, 'utf8');
    const lines = content.split('\n');

    const start = offset || 0;
    const end = limit ? start + limit : lines.length;
    const selectedLines = lines.slice(start, end);

    const numberedLines = selectedLines
      .map((line, idx) => `${start + idx + 1}\t${line}`)
      .join('\n');

    return {
      type: 'text',
      text: numberedLines || '(empty file)'
    };
  }

  async toolWrite({ file_path, content }) {
    const safePath = this.resolvePath(file_path);
    checkPathSafety(safePath, this.workingDirectory);

    const dir = path.dirname(safePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(safePath, content, 'utf8');

    return {
      type: 'text',
      text: `File written successfully: ${file_path}`
    };
  }

  async toolEdit({ file_path, old_string, new_string, replace_all }) {
    const safePath = this.resolvePath(file_path);
    checkPathSafety(safePath, this.workingDirectory);

    if (!fs.existsSync(safePath)) {
      throw new Error(`File not found: ${file_path}`);
    }

    let content = fs.readFileSync(safePath, 'utf8');

    if (replace_all) {
      const count = (content.match(new RegExp(old_string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
      content = content.split(old_string).join(new_string);
      fs.writeFileSync(safePath, content, 'utf8');
      return {
        type: 'text',
        text: `Replaced ${count} occurrence(s) in ${file_path}`
      };
    } else {
      const index = content.indexOf(old_string);
      if (index === -1) {
        throw new Error('old_string not found in file. Make sure it is unique.');
      }

      const secondIndex = content.indexOf(old_string, index + 1);
      if (secondIndex !== -1) {
        throw new Error('old_string appears multiple times. Use replace_all or provide a more unique string.');
      }

      content = content.slice(0, index) + new_string + content.slice(index + old_string.length);
      fs.writeFileSync(safePath, content, 'utf8');

      return {
        type: 'text',
        text: `File edited successfully: ${file_path}`
      };
    }
  }

  async toolBash({ command, timeout = 120000 }) {
    try {
      // Windows: 使用 cmd.exe 而不是 powershell，因为 powershell 对某些命令的处理有问题
      const shell = process.platform === 'win32' ? 'cmd.exe' : '/bin/bash';
      const shellArgs = process.platform === 'win32' ? ['/c', command] : ['-c', command];

      const output = execSync(command, {
        cwd: this.workingDirectory,
        timeout: Math.min(timeout, 600000),
        maxBuffer: 10 * 1024 * 1024,
        encoding: 'utf8',
        shell: shell,
        stdio: ['pipe', 'pipe', 'pipe']
      });

      return {
        type: 'text',
        text: output || '(command completed with no output)'
      };
    } catch (error) {
      // 即使命令失败，也尝试返回输出
      const errorOutput = error.stdout || error.stderr || error.message || '';
      return {
        type: 'text',
        text: errorOutput || `Command failed with exit code ${error.status || 'unknown'}`
      };
    }
  }

  async toolGrep({ pattern, path: searchPath, glob, output_mode = 'files_with_matches' }) {
    const target = searchPath ? this.resolvePath(searchPath) : this.workingDirectory;
    checkPathSafety(target, this.workingDirectory);

    try {
      let command = process.platform === 'win32'
        ? `findstr /S /R /N "${pattern}" "${target}\\*"`
        : `grep -r -n -E "${pattern}" "${target}"`;

      if (glob) {
        command += ` --include="${glob}"`;
      }

      if (output_mode === 'files_with_matches') {
        command += process.platform === 'win32' ? '' : ' -l';
      } else if (output_mode === 'count') {
        command += process.platform === 'win32' ? '' : ' -c';
      }

      const output = execSync(command, {
        cwd: this.workingDirectory,
        encoding: 'utf8',
        maxBuffer: 10 * 1024 * 1024
      });

      return {
        type: 'text',
        text: output || '(no matches found)'
      };
    } catch (error) {
      return {
        type: 'text',
        text: '(no matches found)'
      };
    }
  }

  async toolGlob({ pattern, path: searchPath }) {
    const target = searchPath ? this.resolvePath(searchPath) : this.workingDirectory;
    checkPathSafety(target, this.workingDirectory);

    try {
      const command = process.platform === 'win32'
        ? `powershell -Command "Get-ChildItem -Path '${target}' -Filter '${pattern}' -Recurse -File | Select-Object -ExpandProperty FullName"`
        : `find "${target}" -name "${pattern}" -type f`;

      const output = execSync(command, {
        cwd: this.workingDirectory,
        encoding: 'utf8',
        maxBuffer: 10 * 1024 * 1024
      });

      return {
        type: 'text',
        text: output || '(no files matched)'
      };
    } catch (error) {
      return {
        type: 'text',
        text: '(no files matched)'
      };
    }
  }

  // ==================== 辅助方法 ====================

  resolvePath(filePath) {
    if (path.isAbsolute(filePath)) {
      return path.normalize(filePath);
    }
    return path.normalize(path.join(this.workingDirectory, filePath));
  }
}

module.exports = ToolRegistry;
