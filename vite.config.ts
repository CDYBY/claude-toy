import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import { execSync } from 'child_process';

export default defineConfig({
  base: './',  // 使用相对路径
  publicDir: false,  // 不自动复制 public 目录
  plugins: [
    react(),
    {
      name: 'copy-preload',
      writeBundle() {
        // 移动 index.html 到 dist 根目录，并修正路径
        const htmlSrc = path.resolve(__dirname, 'dist/public/index.html');
        const htmlDest = path.resolve(__dirname, 'dist/index.html');
        if (fs.existsSync(htmlSrc)) {
          let htmlContent = fs.readFileSync(htmlSrc, 'utf8');
          // 修正路径：从 ../index.js 改为 ./index.js
          htmlContent = htmlContent.replace(/src="\.\.\/index\.js"/g, 'src="./index.js"');
          htmlContent = htmlContent.replace(/href="\.\.\/index\.css"/g, 'href="./index.css"');
          fs.writeFileSync(htmlDest, htmlContent, 'utf8');
          fs.rmSync(path.resolve(__dirname, 'dist/public'), { recursive: true });
          console.log('✓ Moved index.html to dist root and fixed paths');
        }

        // 生成 preload.js 打包文件
        try {
          execSync('node build-preload.cjs', { cwd: __dirname, stdio: 'inherit' });
        } catch (error) {
          console.error('Failed to build preload.js:', error);
        }

        // 复制 logo 和 plugin.json
        const filesToCopy = ['logo.png', 'plugin.json'];
        filesToCopy.forEach(file => {
          const src = path.resolve(__dirname, 'public', file);
          const dest = path.resolve(__dirname, 'dist', file);
          if (fs.existsSync(src)) {
            fs.copyFileSync(src, dest);
          }
        });

        // 创建 dist/package.json 强制使用 CommonJS
        const distPackageJson = {
          type: 'commonjs'
        };
        fs.writeFileSync(
          path.resolve(__dirname, 'dist/package.json'),
          JSON.stringify(distPackageJson, null, 2),
          'utf8'
        );

        console.log('✓ Copied static files to dist/');
        console.log('✓ Created dist/package.json for CommonJS');
      }
    }
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    rollupOptions: {
      input: path.resolve(__dirname, 'public/index.html'),
      output: {
        entryFileNames: 'index.js',
        chunkFileNames: 'chunks/[name].[hash].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name === 'index.css') return 'index.css';
          return 'assets/[name].[hash][extname]';
        }
      }
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
});
