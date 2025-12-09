/**
 * Default Widgets
 * 
 * Registers default widget renderers for common tools.
 * These provide fallback UI when no custom widget is registered.
 */

import React from 'react'
import { CheckCircle2, Terminal, FileText } from 'lucide-react'
import { widgetRegistry } from './widgetRegistry'
import { cn } from './utils'

/**
 * Register default widgets
 * This should be called when the package is imported
 */
export function registerDefaultWidgets() {
  // bash_command - Terminal output
  widgetRegistry.registerDefault('bash_command', (toolOutput) => {
    const content = toolOutput?.content || toolOutput?.output || ''
    return (
      <div className="bg-card border border-border rounded-lg p-3">
        <div className="flex items-center gap-2 mb-2">
          <Terminal className="w-4 h-4 text-muted-foreground" />
          <span className="text-xs font-medium text-muted-foreground uppercase">Terminal</span>
        </div>
        <pre className="text-xs text-foreground font-mono whitespace-pre-wrap overflow-x-auto">
          {content || 'Command executed'}
        </pre>
      </div>
    )
  })

  // write_file - File creation notification
  widgetRegistry.registerDefault('write_file', (toolOutput) => {
    const path = toolOutput?.path || 'file'
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-500/5 border border-green-500/20">
        <FileText className="w-4 h-4 text-green-500" />
        <span className="text-sm text-foreground font-medium">
          Created: <code className="text-xs bg-muted px-1 py-0.5 rounded">{path}</code>
        </span>
      </div>
    )
  })

  // Generic success widget
  widgetRegistry.registerDefault('_success', (toolOutput) => {
    const message = toolOutput?.message || 'Tool completed'
    return (
      <div className={cn('flex items-center gap-2 px-3 py-2 rounded-lg bg-green-500/5 border border-green-500/20')}>
        <CheckCircle2 className="w-4 h-4 text-green-600" />
        <span className="text-sm text-green-600 font-medium">{message}</span>
      </div>
    )
  })
}

// Auto-register on import
registerDefaultWidgets()

