# Claude Code uTools Plugin

A uTools plugin that brings Claude Code AI programming assistant capabilities directly into uTools.

## Features

- Full Claude Code functionality without separate CLI installation
- Interactive terminal interface powered by xterm.js
- File operations (Read, Write, Edit)
- Command execution (Bash)
- Code search (Grep, Glob)
- Multi-session management
- Safety confirmations for dangerous operations
- Persistent chat history

## Installation

1. Install dependencies:
```bash
npm install
```

2. Build the plugin:
```bash
npm run build
```

3. The built plugin will be in the `dist` directory. Install it in uTools by:
   - Open uTools settings
   - Go to Plugin Store -> Developer Mode
   - Click "Install Local Plugin"
   - Select the `dist` directory

## Development

Run in development mode:
```bash
npm run dev
```

## Configuration

1. Open the plugin in uTools (type "claude", "cc", or "ai")
2. Click "Settings" and enter your Anthropic API key
3. Create a new session and select a working directory
4. Start chatting with Claude!

## API Key

Get your API key from [console.anthropic.com](https://console.anthropic.com/)

## Security

- All file operations are sandboxed to the working directory
- Dangerous commands require user confirmation
- API keys are stored securely in uTools dbStorage

## License

MIT
