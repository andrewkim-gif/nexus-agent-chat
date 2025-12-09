/**
 * LangGraph Client Types
 */

export interface LangGraphEvent {
  event: string  // 'on_chat_model_stream', 'on_chat_model_end', etc.
  name?: string  // Tool name
  data?: {
    chunk?: string
    content?: string
    input?: any
    output?: any
    error?: string
    final?: boolean
  }
  source?: string  // 'webcontainer_agent', 'browser_agent', etc.
  streaming?: boolean
}

export interface LangGraphChunk {
  type: 'text' | 'event' | 'error' | 'completion' | 'tool_start' | 'tool_end'
  content: string | LangGraphEvent
  metadata?: {
    event?: LangGraphEvent
    source?: string
    toolName?: string
    toolInput?: any
    toolOutput?: any
    streaming?: boolean
    fullContent?: string
  }
}

