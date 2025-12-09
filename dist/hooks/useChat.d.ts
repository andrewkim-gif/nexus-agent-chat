/**
 * useChat - Main hook for chat functionality
 */
import { LangGraphClient } from '../lib/LangGraphClient';
import type { ChatMessage, ChatEvent, ToolInfo } from '../types';
export interface UseChatOptions {
    serverUrl: string;
    conversationId?: string;
    autoReconnect?: boolean;
    reconnectDelay?: number;
    onMessage?: (message: ChatMessage) => void;
    onError?: (error: Error) => void;
    onToolStart?: (tool: ToolInfo) => void;
    onToolEnd?: (tool: ToolInfo) => void;
    onConnectionChange?: (connected: boolean) => void;
    logger?: (message: string, level?: 'log' | 'error' | 'warn') => void;
}
export interface UseChatReturn {
    messages: ChatMessage[];
    events: ChatEvent[];
    isProcessing: boolean;
    isConnected: boolean;
    error: string | null;
    conversationId: string | null;
    sendMessage: (content: string) => Promise<void>;
    clearMessages: () => void;
    reconnect: () => Promise<void>;
    disconnect: () => void;
    abort: () => void;
    client: LangGraphClient | null;
}
export declare function useChat(options: UseChatOptions): UseChatReturn;
//# sourceMappingURL=useChat.d.ts.map