// build-preload.js
// 将多个 preload 模块合并成单个文件

const fs = require('fs');
const path = require('path');

// 读取所有模块 (确保使用 UTF-8 编码)
const securityCode = fs.readFileSync(path.join(__dirname, 'preload/security/sandbox.js'), { encoding: 'utf8' });
const storageCode = fs.readFileSync(path.join(__dirname, 'preload/config/storage.js'), { encoding: 'utf8' });
const claudeClientCode = fs.readFileSync(path.join(__dirname, 'preload/api/claude-client.js'), { encoding: 'utf8' });
const toolsCode = fs.readFileSync(path.join(__dirname, 'preload/tools/index.js'), { encoding: 'utf8' });
const mainCode = fs.readFileSync(path.join(__dirname, 'preload/index.js'), { encoding: 'utf8' });

// 移除各模块中的 require 语句和 module.exports
function cleanModuleCode(code) {
  return code
    // 移除所有 require 语句
    .replace(/const\s+\w+\s+=\s+require\([^)]+\);?\n?/g, '')
    .replace(/const\s+{\s*[^}]+\s*}\s+=\s+require\([^)]+\);?\n?/g, '')
    // 移除 module.exports
    .replace(/module\.exports\s*=\s*{[\s\S]*?};?\s*$/m, '')
    .replace(/module\.exports\s*=\s*\w+;?\s*$/m, '');
}

// 合并代码
const bundledCode = `// @ts-nocheck
/* eslint-disable */
// This file must be treated as CommonJS
'use strict';

// ============================================
// Claude Code uTools Plugin - Preload Bundle
// ============================================

// 统一的依赖声明
const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ==================== Security Module ====================
${cleanModuleCode(securityCode)}

// ==================== Storage Module ====================
${cleanModuleCode(storageCode)}

// ==================== Claude Client Module ====================
${cleanModuleCode(claudeClientCode)}

// ==================== Tools Module ====================
${cleanModuleCode(toolsCode)}

// ==================== Main Module ====================
${cleanModuleCode(mainCode)}
`.trim();

// 写入到 dist 目录 (使用 UTF-8 BOM 确保编码正确)
const outputPath = path.join(__dirname, 'dist/preload.js');
// 添加 UTF-8 BOM
const BOM = '\uFEFF';
fs.writeFileSync(outputPath, BOM + bundledCode, { encoding: 'utf8' });

console.log('✓ Preload bundle created at dist/preload.js');
console.log(`  File size: ${(fs.statSync(outputPath).size / 1024).toFixed(2)} KB`);
