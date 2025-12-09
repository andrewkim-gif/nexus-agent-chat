/**
 * Chat Message Types
 */
export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
    metadata?: {
        toolName?: string;
        toolInput?: any;
        toolOutput?: any;
        source?: string;
        streaming?: boolean;
    };
}
export interface ChatEvent {
    id: string;
    type: 'message' | 'tool_start' | 'tool_end' | 'error' | 'completion';
    role?: 'user' | 'assistant';
    content?: string;
    toolName?: string;
    toolInput?: any;
    toolOutput?: any;
    source?: string;
    streaming?: boolean;
}
export interface ChatState {
    messages: ChatMessage[];
    events: ChatEvent[];
    isProcessing: boolean;
    error: string | null;
    conversationId: string | null;
}
//# sourceMappingURL=chat.d.ts.map