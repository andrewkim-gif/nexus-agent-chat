/**
 * EventCard - Renders different types of chat events
 */
import type { ChatEvent, WidgetRegistry } from '../types';
export interface EventCardProps {
    event: ChatEvent;
    widgets?: WidgetRegistry;
    useDefaultWidgets?: boolean;
    className?: string;
}
/**
 * EventCard - Main router component
 */
export declare function EventCard({ event, widgets, useDefaultWidgets, className }: EventCardProps): import("react/jsx-runtime").JSX.Element | null;
//# sourceMappingURL=EventCard.d.ts.map