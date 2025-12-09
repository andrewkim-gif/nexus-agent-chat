/**
 * ChatInterface - Main chat interface component
 */
import React from 'react';
import type { ChatConfig, WidgetRegistry } from '../types';
export interface ChatInterfaceProps {
    serverUrl: string;
    conversationId?: string;
    config?: Partial<ChatConfig>;
    onMessage?: (message: import('../types').ChatMessage) => void;
    onError?: (error: Error) => void;
    onToolStart?: (tool: import('../types').ToolInfo) => void;
    onToolEnd?: (tool: import('../types').ToolInfo) => void;
    onConnectionChange?: (connected: boolean) => void;
    className?: string;
    style?: React.CSSProperties;
    placeholder?: string;
    disabled?: boolean;
    widgets?: WidgetRegistry;
    useDefaultWidgets?: boolean;
    renderMessage?: (message: import('../types').ChatMessage) => React.ReactNode;
    renderInput?: (props: import('./MessageInput').MessageInputProps) => React.ReactNode;
}
export declare function ChatInterface({ serverUrl, conversationId, config, onMessage, onError, onToolStart, onToolEnd, onConnectionChange, className, style, placeholder, disabled, widgets, useDefaultWidgets, renderMessage, renderInput }: ChatInterfaceProps): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=ChatInterface.d.ts.map