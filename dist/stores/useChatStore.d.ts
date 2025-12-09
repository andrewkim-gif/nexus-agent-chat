/**
 * Chat Store - Zustand store for chat state management
 */
import type { ChatMessage, ChatEvent, ChatState } from '../types/chat';
interface ChatStore extends ChatState {
    isConnected: boolean;
    addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
    updateMessage: (id: string, updates: Partial<ChatMessage>) => void;
    addEvent: (event: Omit<ChatEvent, 'id'>) => void;
    updateEvent: (id: string, updates: Partial<ChatEvent>) => void;
    clearMessages: () => void;
    clearEvents: () => void;
    setProcessing: (processing: boolean) => void;
    setConnected: (connected: boolean) => void;
    setError: (error: string | null) => void;
    setConversationId: (id: string | null) => void;
    reset: () => void;
}
export declare const useChatStore: import("zustand").UseBoundStore<import("zustand").StoreApi<ChatStore>>;
export {};
//# sourceMappingURL=useChatStore.d.ts.map