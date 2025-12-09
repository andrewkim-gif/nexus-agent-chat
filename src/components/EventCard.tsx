/**
 * EventCard - Renders different types of chat events
 */

import React from 'react'
import Markdown from 'react-markdown'
import { cn } from '../lib/utils'
import { widgetRegistry } from '../lib/widgetRegistry'
import type { ChatEvent, WidgetRegistry } from '../types'
import {
  User,
  Loader2,
  CheckCircle2,
  Zap,
  Terminal,
  FileText,
  TrendingUp,
  Wallet,
  Send as SendIcon
} from 'lucide-react'

export interface EventCardProps {
  event: ChatEvent
  widgets?: WidgetRegistry
  useDefaultWidgets?: boolean
  className?: string
}

/**
 * MessageCard - User/Assistant messages
 */
function MessageCard({ event, className }: { event: ChatEvent; className?: string }) {
  if (event.type !== 'message') return null

  const isUser = event.role === 'user'

  return (
    <div className={cn('w-full flex gap-3', className)}>
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-muted-foreground">
          <User className="w-4 h-4" />
        </div>
      )}

      <div className="flex-1 text-sm text-foreground leading-relaxed pt-1 prose prose-sm dark:prose-invert max-w-none">
        <Markdown>{event.content || ''}</Markdown>
      </div>
    </div>
  )
}

/**
 * ToolStartCard - Tool invocation started (loading state)
 */
function ToolStartCard({ event, className }: { event: ChatEvent; className?: string }) {
  if (event.type !== 'tool_start') return null

  const toolName = event.toolName || 'tool'
  const toolInput = event.toolInput || {}

  let Icon = Zap
  let title = toolName
  let subtitle = ''

  // Tool-specific icons and titles
  if (toolName === 'cross_token_chart') {
    Icon = TrendingUp
    title = 'Loading Chart'
    subtitle = toolInput.interval ? `Interval: ${toolInput.interval}` : ''
  } else if (toolName === 'wallet_connect') {
    Icon = Wallet
    title = 'Connecting Wallet'
  } else if (toolName === 'token_transaction') {
    Icon = SendIcon
    title = 'Preparing Transaction'
    subtitle = toolInput.to ? `To: ${toolInput.to.slice(0, 10)}...` : ''
  } else if (toolName === 'bash_command') {
    Icon = Terminal
    title = 'Running Command'
    subtitle = toolInput.command ? toolInput.command.slice(0, 40) + (toolInput.command.length > 40 ? '...' : '') : ''
  } else if (toolName === 'write_file') {
    Icon = FileText
    title = 'Writing File'
    subtitle = toolInput.path || ''
  } else if (toolName === 'get_wallet_balance') {
    Icon = Wallet
    title = 'Checking Balance'
    subtitle = toolInput.address ? `${toolInput.address.slice(0, 10)}...` : 'Connected wallet'
  }

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-lg',
        'bg-primary/5 border-2 border-primary/30',
        'shadow-sm',
        className
      )}
    >
      <div className="relative">
        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-primary/10">
          <Icon className="w-4 h-4 text-primary" />
        </div>
        <Loader2 className="w-4 h-4 text-primary animate-spin absolute -top-1 -right-1" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-primary">{title}</div>
        {subtitle && <div className="text-xs text-muted-foreground truncate">{subtitle}</div>}
      </div>
    </div>
  )
}

/**
 * ToolEndCard - Tool completed (render widgets!)
 */
function ToolEndCard({
  event,
  widgets,
  useDefaultWidgets = true,
  className
}: {
  event: ChatEvent
  widgets?: WidgetRegistry
  useDefaultWidgets?: boolean
  className?: string
}) {
  if (event.type !== 'tool_end') return null

  const toolName = event.toolName || 'tool'
  const toolOutput = event.toolOutput || {}
  const toolInput = event.toolInput

  // Try custom widgets first
  const customRenderer = widgets?.[toolName]

  // Then try registry
  const registryRenderer = widgetRegistry.getRenderer(toolName, useDefaultWidgets)

  // Use custom widget if provided
  if (customRenderer) {
    return (
      <div className={cn('space-y-2', className)}>
        {customRenderer(toolOutput, toolInput)}
      </div>
    )
  }

  // Use registry widget if available
  if (registryRenderer) {
    return (
      <div className={cn('space-y-2', className)}>
        {registryRenderer(toolOutput, toolInput)}
      </div>
    )
  }

  // Default fallback UI
  if (toolOutput.ok === true || toolOutput.message) {
    return (
      <div className={cn('flex items-center gap-2 px-3 py-2 rounded-lg bg-green-500/5 border border-green-500/20', className)}>
        <CheckCircle2 className="w-4 h-4 text-green-600" />
        <span className="text-sm text-green-600 font-medium">{toolOutput.message || 'Tool completed'}</span>
      </div>
    )
  }

  // Show raw output for unknown tools
  return (
    <div className={cn('bg-card border border-border rounded-lg p-3', className)}>
      <div className="flex items-center gap-2 mb-2">
        <CheckCircle2 className="w-4 h-4 text-green-600" />
        <span className="text-xs font-medium text-muted-foreground uppercase">{toolName}</span>
      </div>
      <pre className="text-xs text-foreground font-mono whitespace-pre-wrap overflow-x-auto">
        {typeof toolOutput === 'string' ? toolOutput : JSON.stringify(toolOutput, null, 2)}
      </pre>
    </div>
  )
}

/**
 * ErrorCard - Error display
 */
function ErrorCard({ event, className }: { event: ChatEvent; className?: string }) {
  if (event.type !== 'error') return null

  return (
    <div className={cn('flex items-center gap-2 px-3 py-2 rounded-lg bg-destructive/5 border border-destructive/20', className)}>
      <span className="text-sm text-destructive font-medium">{event.content || 'An error occurred'}</span>
    </div>
  )
}

/**
 * EventCard - Main router component
 */
export function EventCard({ event, widgets, useDefaultWidgets = true, className }: EventCardProps) {
  switch (event.type) {
    case 'message':
      return <MessageCard event={event} className={className} />
    case 'tool_start':
      return <ToolStartCard event={event} className={className} />
    case 'tool_end':
      return (
        <ToolEndCard
          event={event}
          widgets={widgets}
          useDefaultWidgets={useDefaultWidgets}
          className={className}
        />
      )
    case 'error':
      return <ErrorCard event={event} className={className} />
    default:
      return null
  }
}

