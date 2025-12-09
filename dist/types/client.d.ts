/**
 * LangGraph Client Types
 */
export interface LangGraphEvent {
    event: string;
    name?: string;
    data?: {
        chunk?: string;
        content?: string;
        input?: any;
        output?: any;
        error?: string;
        final?: boolean;
    };
    source?: string;
    streaming?: boolean;
}
export interface LangGraphChunk {
    type: 'text' | 'event' | 'error' | 'completion' | 'tool_start' | 'tool_end';
    content: string | LangGraphEvent;
    metadata?: {
        event?: LangGraphEvent;
        source?: string;
        toolName?: string;
        toolInput?: any;
        toolOutput?: any;
        streaming?: boolean;
        fullContent?: string;
    };
}
//# sourceMappingURL=client.d.ts.map