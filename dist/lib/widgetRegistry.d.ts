/**
 * Widget Registry System
 *
 * Manages widget renderers for different tool names.
 * Supports both default widgets (built-in) and custom widgets (user-registered).
 */
import type { WidgetRenderer, WidgetRegistry } from '../types/widgets';
declare class WidgetRegistryManager {
    private defaultWidgets;
    private customWidgets;
    /**
     * Register a default widget (built-in, used by package)
     */
    registerDefault(toolName: string, renderer: WidgetRenderer): void;
    /**
     * Register a custom widget (user-provided)
     */
    register(toolName: string, renderer: WidgetRenderer): void;
    /**
     * Get widget renderer for a tool name
     * Custom widgets take precedence over default widgets
     */
    getRenderer(toolName: string, useDefaults?: boolean): WidgetRenderer | null;
    /**
     * Get all registered widgets (default + custom)
     */
    getAll(useDefaults?: boolean): WidgetRegistry;
    /**
     * Unregister a custom widget
     */
    unregister(toolName: string): void;
    /**
     * Clear all custom widgets
     */
    clear(): void;
    /**
     * Check if a widget is registered
     */
    has(toolName: string, useDefaults?: boolean): boolean;
    /**
     * Get list of all registered tool names
     */
    getToolNames(useDefaults?: boolean): string[];
}
export declare const widgetRegistry: WidgetRegistryManager;
/**
 * Global widget registration function (convenience)
 */
export declare function registerWidget(toolName: string, renderer: WidgetRenderer): void;
/**
 * Unregister a widget
 */
export declare function unregisterWidget(toolName: string): void;
export {};
//# sourceMappingURL=widgetRegistry.d.ts.map