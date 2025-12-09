/**
 * LangGraphClient - WebSocket client for LangGraph-based ara-server
 *
 * Uses LangGraph NATIVE event format (not OpenHands format!)
 *
 * LangGraph Event Types:
 * - on_chat_model_stream: LLM token streaming
 * - on_chat_model_end: LLM response complete
 * - on_tool_start: Tool invocation started (shows input)
 * - on_tool_end: Tool invocation completed (shows output/widget data)
 */
import type { LangGraphChunk } from '../types/client';
export interface LangGraphClientOptions {
    baseUrl?: string;
    logger?: (message: string, level?: 'log' | 'error' | 'warn') => void;
}
/**
 * LangGraph WebSocket Client
 *
 * Usage:
 * ```typescript
 * const client = new LangGraphClient({ baseUrl: 'http://localhost:1100' })
 * for await (const chunk of client.streamChat('크로스 차트 보여줘')) {
 *   if (chunk.type === 'text') console.log(chunk.content)
 *   if (chunk.type === 'tool_end') renderWidget(chunk.metadata.toolOutput)
 * }
 * ```
 */
export declare class LangGraphClient {
    private ws;
    private readonly wsUrl;
    private conversationId;
    private messageQueue;
    private resolveNext;
    private logger;
    constructor(options?: LangGraphClientOptions);
    private _generateConversationId;
    private _waitForServer;
    private _connect;
    private _getNextEvent;
    /**
     * Send message and stream response using LangGraph native events
     */
    streamChat(message: string, abortSignal?: AbortSignal): AsyncIterable<LangGraphChunk>;
    disconnect(): void;
    isConnected(): boolean;
    getConversationId(): string | null;
    setConversationId(id: string | null): void;
}
//# sourceMappingURL=LangGraphClient.d.ts.map