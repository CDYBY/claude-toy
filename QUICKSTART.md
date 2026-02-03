# Quick Start Guide

## Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Build the plugin**:
   ```bash
   npm run build
   ```

3. **Install in uTools**:
   - Open uTools (Alt + Space)
   - Type "设置" or "Settings" and press Enter
   - Navigate to: 插件应用 → 插件中心 → 开发者 → 安装本地插件
   - Select the `dist` folder from this project

## First Use

1. **Open the plugin**:
   - Press Alt + Space to open uTools
   - Type `claude`, `cc`, or `ai`
   - Press Enter

2. **Configure API Key**:
   - Click "Open Settings" button
   - Enter your Anthropic API Key (get it from https://console.anthropic.com/)
   - Click "Save"

3. **Create a Session**:
   - Click "Create Session" button
   - Enter a session name (e.g., "My Project")
   - Click "Browse" to select your project directory
   - Click "Create"

4. **Start Chatting**:
   - Type your message in the terminal
   - Press Enter to send
   - Claude will respond and can use tools to:
     - Read and edit files
     - Execute commands
     - Search code
     - Analyze your project

## Usage Examples

### Ask about your project
```
What is the structure of this project?
```

### Create a new file
```
Create a README.md file with a basic project description
```

### Edit existing code
```
Add error handling to the getUserData function in src/api.js
```

### Run commands
```
Run the test suite
```

### Debug issues
```
Why is the login page not working? Check the auth.js file
```

## Keyboard Shortcuts

- **Enter**: Send message
- **Ctrl+C**: Abort current request
- **Backspace**: Delete character

## Tips

1. **Confirmations**: Claude will ask for confirmation before:
   - Writing/editing files
   - Running dangerous commands
   - Installing packages

2. **Sessions**: Create different sessions for different projects. Each session has its own:
   - Working directory
   - Message history
   - Context

3. **Models**: Go to Settings to change the model:
   - Claude Sonnet 4.5 (recommended, balanced)
   - Claude Opus 4.5 (most capable, slower)
   - Claude 3.5 Sonnet (previous version)

4. **Safety**: All operations are sandboxed to your selected working directory

## Troubleshooting

### "API Key not configured"
- Go to Settings and enter your API key
- Make sure it starts with `sk-ant-`

### "Working directory not set"
- Create a new session and select a directory

### Terminal not responding
- Press Ctrl+C to abort the current request
- Refresh the plugin (close and reopen)

### Tool execution errors
- Check that your working directory is correct
- Ensure you have permissions for the operation
- Check the terminal output for error details

## Development Mode

Run in development mode with hot reload:
```bash
npm run dev
```

Then open http://localhost:5173 in your browser (Note: uTools APIs won't work in browser, only in uTools environment)

## Support

For issues, questions, or suggestions, please create an issue on GitHub.
