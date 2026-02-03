// preload/security/sandbox.js
// 安全检查和权限管理

const path = require('path');

/**
 * 检查路径是否在工作目录内
 */
function checkPathSafety(filePath, workingDirectory) {
  const normalized = path.normalize(filePath);
  const normalizedWorkDir = path.normalize(workingDirectory);

  if (!normalized.startsWith(normalizedWorkDir)) {
    throw new Error(`Access denied: Path outside working directory: ${filePath}`);
  }

  return true;
}

/**
 * 检查命令是否包含危险操作
 */
function isDangerousCommand(command) {
  // 添加参数检查
  if (!command || typeof command !== 'string') {
    return false;
  }

  const dangerousPatterns = [
    /rm\s+-rf/i,
    /format\s+/i,
    /shutdown/i,
    /reboot/i,
    /mkfs/i,
    /dd\s+if=/i,
    /:\(\)\{.*:\|:.*\}/,  // fork bomb
    />\s*\/dev\/sd/i
  ];

  return dangerousPatterns.some(pattern => pattern.test(command));
}

/**
 * 检查工具调用是否需要用户确认
 */
function requiresConfirmation(toolName, params) {
  // 添加参数检查
  if (!params) {
    return { needs: false };
  }

  switch (toolName) {
    case 'Write':
      return {
        needs: true,
        reason: 'write_file',
        message: `Create/overwrite file: ${params.file_path}?`
      };

    case 'Edit':
      return {
        needs: true,
        reason: 'edit_file',
        message: `Edit file: ${params.file_path}?`
      };

    case 'Bash':
      const cmd = params.command;

      // 检查 command 是否存在
      if (!cmd || typeof cmd !== 'string') {
        return { needs: false };
      }

      if (isDangerousCommand(cmd)) {
        return {
          needs: true,
          reason: 'dangerous_command',
          message: `Execute potentially dangerous command: ${cmd}?`
        };
      }

      if (cmd.includes('rm ') || cmd.includes('del ')) {
        return {
          needs: true,
          reason: 'delete_operation',
          message: `Execute delete command: ${cmd}?`
        };
      }

      if (cmd.includes('git commit') || cmd.includes('git push')) {
        return {
          needs: true,
          reason: 'git_operation',
          message: `Execute git operation: ${cmd}?`
        };
      }

      if (cmd.includes('npm install') || cmd.includes('yarn add') ||
          cmd.includes('pip install') || cmd.includes('cargo install')) {
        return {
          needs: true,
          reason: 'package_install',
          message: `Install package: ${cmd}?`
        };
      }

      if (cmd.includes('>') || cmd.includes('>>')) {
        return {
          needs: true,
          reason: 'redirect',
          message: `Execute command with file redirection: ${cmd}?`
        };
      }

      return { needs: false };

    default:
      return { needs: false };
  }
}

/**
 * 危险命令黑名单
 */
const BLOCKED_COMMANDS = [
  'format',
  'shutdown',
  'reboot',
  'init 0',
  'init 6',
  'halt',
  'poweroff'
];

/**
 * 检查命令是否被完全禁止
 */
function isBlockedCommand(command) {
  // 添加参数检查
  if (!command || typeof command !== 'string') {
    return false;
  }

  const lower = command.toLowerCase().trim();
  return BLOCKED_COMMANDS.some(blocked => lower.startsWith(blocked));
}

module.exports = {
  checkPathSafety,
  isDangerousCommand,
  requiresConfirmation,
  isBlockedCommand
};
