/**
 * Widget Registry System
 * 
 * Manages widget renderers for different tool names.
 * Supports both default widgets (built-in) and custom widgets (user-registered).
 */

import type { WidgetRenderer, WidgetRegistry } from '../types/widgets'

class WidgetRegistryManager {
  private defaultWidgets: WidgetRegistry = {}
  private customWidgets: WidgetRegistry = {}

  /**
   * Register a default widget (built-in, used by package)
   */
  registerDefault(toolName: string, renderer: WidgetRenderer): void {
    this.defaultWidgets[toolName] = renderer
  }

  /**
   * Register a custom widget (user-provided)
   */
  register(toolName: string, renderer: WidgetRenderer): void {
    this.customWidgets[toolName] = renderer
  }

  /**
   * Get widget renderer for a tool name
   * Custom widgets take precedence over default widgets
   */
  getRenderer(toolName: string, useDefaults: boolean = true): WidgetRenderer | null {
    // Custom widgets take precedence
    if (this.customWidgets[toolName]) {
      return this.customWidgets[toolName]
    }
    
    // Default widgets (if enabled)
    if (useDefaults && this.defaultWidgets[toolName]) {
      return this.defaultWidgets[toolName]
    }
    
    return null
  }

  /**
   * Get all registered widgets (default + custom)
   */
  getAll(useDefaults: boolean = true): WidgetRegistry {
    return useDefaults
      ? { ...this.defaultWidgets, ...this.customWidgets }
      : this.customWidgets
  }

  /**
   * Unregister a custom widget
   */
  unregister(toolName: string): void {
    delete this.customWidgets[toolName]
  }

  /**
   * Clear all custom widgets
   */
  clear(): void {
    this.customWidgets = {}
  }

  /**
   * Check if a widget is registered
   */
  has(toolName: string, useDefaults: boolean = true): boolean {
    return this.getRenderer(toolName, useDefaults) !== null
  }

  /**
   * Get list of all registered tool names
   */
  getToolNames(useDefaults: boolean = true): string[] {
    return Object.keys(this.getAll(useDefaults))
  }
}

// Singleton instance
export const widgetRegistry = new WidgetRegistryManager()

/**
 * Global widget registration function (convenience)
 */
export function registerWidget(
  toolName: string,
  renderer: WidgetRenderer
): void {
  widgetRegistry.register(toolName, renderer)
}

/**
 * Unregister a widget
 */
export function unregisterWidget(toolName: string): void {
  widgetRegistry.unregister(toolName)
}

