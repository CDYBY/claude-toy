#!/bin/bash

echo "================================"
echo "Building Claude Code uTools Plugin"
echo "================================"
echo ""

echo "[1/3] Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "Error: npm install failed"
    exit 1
fi

echo ""
echo "[2/3] Building the plugin..."
npm run build
if [ $? -ne 0 ]; then
    echo "Error: build failed"
    exit 1
fi

echo ""
echo "[3/3] Build complete!"
echo ""
echo "================================"
echo "Plugin built successfully!"
echo "================================"
echo ""
echo "The plugin is ready in the 'dist' folder."
echo ""
echo "Next steps:"
echo "1. Open uTools (Alt + Space)"
echo "2. Type '设置' and press Enter"
echo "3. Go to: 插件应用 → 插件中心 → 开发者 → 安装本地插件"
echo "4. Select the 'dist' folder from this project"
echo ""
echo "See QUICKSTART.md for detailed usage instructions."
