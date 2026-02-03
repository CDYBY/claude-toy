// src/types/claude.d.ts
// Claude API 类型定义

export interface Message {
  role: 'user' | 'assistant';
  content: string | ContentBlock[];
  timestamp?: number;
}

export interface ContentBlock {
  type: 'text' | 'tool_use' | 'tool_result';
  text?: string;
  id?: string;
  name?: string;
  input?: any;
  tool_use_id?: string;
  content?: string;
  is_error?: boolean;
}

export interface StreamEvent {
  type: 'message_start' | 'content_block_start' | 'content_block_delta' |
        'content_block_stop' | 'message_delta' | 'message_stop' | 'text_delta';
  message?: any;
  content_block?: ContentBlock;
  index?: number;
  delta?: any;
  usage?: Usage;
}

export interface Usage {
  input_tokens: number;
  output_tokens: number;
}

export interface ClaudeResponse {
  id: string;
  role: 'assistant';
  content: ContentBlock[];
  stop_reason: 'end_turn' | 'tool_use' | 'max_tokens' | null;
  usage: Usage;
}

export interface SendMessageOptions {
  messages: Message[];
  system?: string;
  model?: string;
  max_tokens?: number;
  onStream?: (event: StreamEvent) => void;
  onToolUse?: (event: ToolEvent) => void;
  onComplete?: (response: ClaudeResponse) => void;
  onError?: (error: Error) => void;
  requestConfirmation?: (confirmation: ConfirmationRequest) => Promise<boolean>;
}

export interface ToolEvent {
  type: 'tool_start' | 'tool_complete' | 'tool_error';
  tool: string;
  input?: any;
  result?: string;
  error?: string;
}

export interface ConfirmationRequest {
  needs: boolean;
  reason: string;
  message: string;
}
