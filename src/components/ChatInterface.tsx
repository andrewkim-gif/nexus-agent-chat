/**
 * ChatInterface - Main chat interface component
 */

import React, { useState } from 'react'
import { useChat } from '../hooks/useChat'
import { useAutoScroll } from '../hooks/useAutoScroll'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'
import { Loader2 } from 'lucide-react'
import { cn } from '../lib/utils'
import type { ChatConfig, WidgetRegistry } from '../types'

export interface ChatInterfaceProps {
  // Required
  serverUrl: string

  // Optional
  conversationId?: string
  config?: Partial<ChatConfig>

  // Event handlers
  onMessage?: (message: import('../types').ChatMessage) => void
  onError?: (error: Error) => void
  onToolStart?: (tool: import('../types').ToolInfo) => void
  onToolEnd?: (tool: import('../types').ToolInfo) => void
  onConnectionChange?: (connected: boolean) => void

  // Customization
  className?: string
  style?: React.CSSProperties
  placeholder?: string
  disabled?: boolean

  // Widget system
  widgets?: WidgetRegistry
  useDefaultWidgets?: boolean

  // Advanced
  renderMessage?: (message: import('../types').ChatMessage) => React.ReactNode
  renderInput?: (props: import('./MessageInput').MessageInputProps) => React.ReactNode
}

export function ChatInterface({
  serverUrl,
  conversationId,
  config = {},
  onMessage,
  onError,
  onToolStart,
  onToolEnd,
  onConnectionChange,
  className,
  style,
  placeholder = 'Ask anything...',
  disabled = false,
  widgets,
  useDefaultWidgets = true,
  renderMessage,
  renderInput
}: ChatInterfaceProps) {
  const [inputValue, setInputValue] = useState('')

  const {
    messages,
    events,
    isProcessing,
    isConnected,
    error,
    sendMessage,
    clearMessages,
    abort
  } = useChat({
    serverUrl,
    conversationId,
    autoReconnect: config.autoReconnect ?? true,
    reconnectDelay: config.reconnectDelay ?? 1000,
    onMessage: onMessage || config.onMessage,
    onError: onError || config.onError,
    onToolStart: onToolStart || config.onToolStart,
    onToolEnd: onToolEnd || config.onToolEnd,
    onConnectionChange: onConnectionChange || config.onConnectionChange,
    logger: config.logger
  })

  const { scrollRef } = useAutoScroll([events, isProcessing, error])

  const handleSubmit = async (message: string) => {
    if (!message.trim() || disabled || isProcessing) return
    await sendMessage(message)
  }

  const handleAbort = () => {
    abort()
  }

  return (
    <div
      className={cn('flex flex-col h-full bg-background', className)}
      style={style}
    >
      {/* Messages Area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4"
      >
        {/* Empty State */}
        {events.length === 0 && !isProcessing && !error && (
          <div className="flex flex-col items-center justify-center h-full gap-6 px-6">
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold text-foreground">Chat</h3>
              <p className="text-sm text-muted-foreground">Start a conversation</p>
            </div>
          </div>
        )}

        {/* Event List */}
        <div className="space-y-4">
          <MessageList
            events={events}
            widgets={widgets}
            useDefaultWidgets={useDefaultWidgets}
            renderEvent={renderMessage ? (event) => {
              if (event.type === 'message' && event.role) {
                const message = messages.find(m => m.id === event.id)
                if (message) {
                  return renderMessage(message)
                }
              }
              return null
            } : undefined}
          />
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-card border border-destructive rounded-lg p-4 mt-4">
            <div className="flex items-center gap-2 text-destructive text-sm font-medium mb-1">
              Error
            </div>
            <p className="text-sm text-foreground">{error}</p>
          </div>
        )}

        {/* Loading */}
        {isProcessing && events.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8">
            <Loader2 className="w-6 h-6 text-muted-foreground animate-spin mb-2" />
            <p className="text-xs text-muted-foreground">Thinking...</p>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="flex-shrink-0 px-4 py-3 border-t border-border">
        {renderInput ? (
          renderInput({
            value: inputValue,
            onChange: setInputValue,
            onSubmit: handleSubmit,
            onAbort: handleAbort,
            disabled: disabled || !isConnected,
            loading: isProcessing,
            placeholder
          })
        ) : (
          <MessageInput
            value={inputValue}
            onChange={setInputValue}
            onSubmit={handleSubmit}
            onAbort={handleAbort}
            disabled={disabled || !isConnected}
            loading={isProcessing}
            placeholder={placeholder}
          />
        )}
      </div>
    </div>
  )
}

