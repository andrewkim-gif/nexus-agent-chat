/**
 * MessageList - Displays list of chat messages and events
 */
import React from 'react';
import type { ChatEvent, WidgetRegistry } from '../types';
export interface MessageListProps {
    events: ChatEvent[];
    widgets?: WidgetRegistry;
    useDefaultWidgets?: boolean;
    renderEvent?: (event: ChatEvent) => React.ReactNode;
    className?: string;
}
export declare function MessageList({ events, widgets, useDefaultWidgets, renderEvent, className }: MessageListProps): import("react/jsx-runtime").JSX.Element | null;
//# sourceMappingURL=MessageList.d.ts.map