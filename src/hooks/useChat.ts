/**
 * useChat - Main hook for chat functionality
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { LangGraphClient, type LangGraphClientOptions } from '../lib/LangGraphClient'
import { useChatStore } from '../stores/useChatStore'
import type { ChatMessage, ChatEvent, ToolInfo } from '../types'
import type { LangGraphChunk } from '../types/client'

export interface UseChatOptions {
  serverUrl: string
  conversationId?: string
  autoReconnect?: boolean
  reconnectDelay?: number
  onMessage?: (message: ChatMessage) => void
  onError?: (error: Error) => void
  onToolStart?: (tool: ToolInfo) => void
  onToolEnd?: (tool: ToolInfo) => void
  onConnectionChange?: (connected: boolean) => void
  logger?: (message: string, level?: 'log' | 'error' | 'warn') => void
}

export interface UseChatReturn {
  // State
  messages: ChatMessage[]
  events: ChatEvent[]
  isProcessing: boolean
  isConnected: boolean
  error: string | null
  conversationId: string | null

  // Actions
  sendMessage: (content: string) => Promise<void>
  clearMessages: () => void
  reconnect: () => Promise<void>
  disconnect: () => void
  abort: () => void

  // Client access
  client: LangGraphClient | null
}

export function useChat(options: UseChatOptions): UseChatReturn {
  const {
    serverUrl,
    conversationId: initialConversationId,
    autoReconnect = true,
    reconnectDelay = 1000,
    onMessage,
    onError,
    onToolStart,
    onToolEnd,
    onConnectionChange,
    logger
  } = options

  const clientRef = useRef<LangGraphClient | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const {
    messages,
    events,
    isProcessing,
    isConnected: storeIsConnected,
    error,
    conversationId,
    addMessage,
    addEvent,
    updateMessage,
    setProcessing,
    setConnected,
    setError,
    setConversationId,
    clearMessages: clearStoreMessages,
    clearEvents: clearStoreEvents
  } = useChatStore()

  // Initialize client
  useEffect(() => {
    if (!clientRef.current) {
      const clientOptions: LangGraphClientOptions = {
        baseUrl: serverUrl,
        logger
      }
      clientRef.current = new LangGraphClient(clientOptions)

      if (initialConversationId) {
        clientRef.current.setConversationId(initialConversationId)
        setConversationId(initialConversationId)
      }
    }

    return () => {
      if (clientRef.current) {
        clientRef.current.disconnect()
        clientRef.current = null
      }
    }
  }, [serverUrl, initialConversationId, logger, setConversationId])

  // Track connection state
  useEffect(() => {
    if (!clientRef.current) return

    const checkConnection = () => {
      const connected = clientRef.current?.isConnected() || false
      setConnected(connected)
      onConnectionChange?.(connected)
    }

    const interval = setInterval(checkConnection, 1000)
    checkConnection()

    return () => clearInterval(interval)
  }, [onConnectionChange, setConnected])

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || !clientRef.current) return

      setProcessing(true)
      setError(null)

      // Add user message
      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: content.trim(),
        timestamp: new Date()
      }
      addMessage(userMessage)
      onMessage?.(userMessage)

      // Add user event
      const userEvent: ChatEvent = {
        id: `event-user-${Date.now()}`,
        type: 'message',
        role: 'user',
        content: content.trim()
      }
      addEvent(userEvent)

      // Create abort controller
      const abortController = new AbortController()
      abortControllerRef.current = abortController

      // Get or set conversation ID
      let currentConvId = conversationId || clientRef.current.getConversationId()
      if (!currentConvId) {
        currentConvId = `conv-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
        clientRef.current.setConversationId(currentConvId)
        setConversationId(currentConvId)
      }

      // Create assistant message for streaming
      const assistantMessageId = `assistant-${Date.now()}`
      let streamingContent = ''

      try {
        // Stream response
        for await (const chunk of clientRef.current.streamChat(content.trim(), abortController.signal)) {
          if (abortController.signal.aborted) {
            break
          }

          switch (chunk.type) {
            case 'text':
              streamingContent = typeof chunk.content === 'string' ? chunk.content : ''
              updateMessage(assistantMessageId, {
                content: streamingContent,
                metadata: {
                  ...chunk.metadata,
                  streaming: chunk.metadata?.streaming
                }
              })
              break

            case 'tool_start':
              const toolStartEvent: ChatEvent = {
                id: `event-tool-start-${Date.now()}`,
                type: 'tool_start',
                toolName: chunk.metadata?.toolName,
                toolInput: chunk.metadata?.toolInput,
                source: chunk.metadata?.source
              }
              addEvent(toolStartEvent)

              if (chunk.metadata?.toolName) {
                onToolStart?.({
                  name: chunk.metadata.toolName,
                  input: chunk.metadata.toolInput,
                  source: chunk.metadata.source
                })
              }
              break

            case 'tool_end':
              const toolEndEvent: ChatEvent = {
                id: `event-tool-end-${Date.now()}`,
                type: 'tool_end',
                toolName: chunk.metadata?.toolName,
                toolOutput: chunk.metadata?.toolOutput,
                toolInput: chunk.metadata?.toolInput,
                source: chunk.metadata?.source
              }
              addEvent(toolEndEvent)

              if (chunk.metadata?.toolName) {
                onToolEnd?.({
                  name: chunk.metadata.toolName,
                  input: chunk.metadata.toolInput,
                  output: chunk.metadata.toolOutput,
                  source: chunk.metadata.source
                })
              }
              break

            case 'error':
              const errorMsg = typeof chunk.content === 'string' ? chunk.content : 'Unknown error'
              setError(errorMsg)
              onError?.(new Error(errorMsg))

              const errorEvent: ChatEvent = {
                id: `event-error-${Date.now()}`,
                type: 'error',
                content: errorMsg
              }
              addEvent(errorEvent)
              break

            case 'completion':
              // Finalize assistant message
              const finalMessage: ChatMessage = {
                id: assistantMessageId,
                role: 'assistant',
                content: streamingContent,
                timestamp: new Date(),
                metadata: {
                  streaming: false
                }
              }
              updateMessage(assistantMessageId, finalMessage)
              onMessage?.(finalMessage)
              break
          }
        }

        setProcessing(false)
      } catch (error) {
        setProcessing(false)
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        setError(errorMessage)
        onError?.(error instanceof Error ? error : new Error(errorMessage))
      } finally {
        abortControllerRef.current = null
      }
    },
    [
      conversationId,
      addMessage,
      addEvent,
      updateMessage,
      setProcessing,
      setConnected,
      setError,
      setConversationId,
      onMessage,
      onError,
      onToolStart,
      onToolEnd
    ]
  )

  const clearMessages = useCallback(() => {
    clearStoreMessages()
    clearStoreEvents()
  }, [clearStoreMessages, clearStoreEvents])

  const reconnect = useCallback(async () => {
    if (clientRef.current) {
      clientRef.current.disconnect()
    }

    const clientOptions: LangGraphClientOptions = {
      baseUrl: serverUrl,
      logger
    }
    clientRef.current = new LangGraphClient(clientOptions)

    if (conversationId) {
      clientRef.current.setConversationId(conversationId)
    }
  }, [serverUrl, conversationId, logger])

  const disconnect = useCallback(() => {
    if (clientRef.current) {
      clientRef.current.disconnect()
      setConnected(false)
      onConnectionChange?.(false)
    }
  }, [onConnectionChange, setConnected])

  const abort = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setProcessing(false)
  }, [setProcessing])

  return {
    messages,
    events,
    isProcessing,
    isConnected: storeIsConnected,
    error,
    conversationId,
    sendMessage,
    clearMessages,
    reconnect,
    disconnect,
    abort,
    client: clientRef.current
  }
}

