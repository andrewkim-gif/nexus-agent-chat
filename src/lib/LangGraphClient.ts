/**
 * LangGraphClient - WebSocket client for LangGraph-based ara-server
 *
 * Uses LangGraph NATIVE event format (not OpenHands format!)
 *
 * LangGraph Event Types:
 * - on_chat_model_stream: LLM token streaming
 * - on_chat_model_end: LLM response complete
 * - on_tool_start: Tool invocation started (shows input)
 * - on_tool_end: Tool invocation completed (shows output/widget data)
 */

import type { LangGraphEvent, LangGraphChunk } from '../types/client'

export interface LangGraphClientOptions {
  baseUrl?: string
  logger?: (message: string, level?: 'log' | 'error' | 'warn') => void
}

/**
 * LangGraph WebSocket Client
 *
 * Usage:
 * ```typescript
 * const client = new LangGraphClient({ baseUrl: 'http://localhost:1100' })
 * for await (const chunk of client.streamChat('크로스 차트 보여줘')) {
 *   if (chunk.type === 'text') console.log(chunk.content)
 *   if (chunk.type === 'tool_end') renderWidget(chunk.metadata.toolOutput)
 * }
 * ```
 */
export class LangGraphClient {
  private ws: WebSocket | null = null
  private readonly wsUrl: string
  private conversationId: string | null = null
  private messageQueue: LangGraphEvent[] = []
  private resolveNext: ((event: LangGraphEvent) => void) | null = null
  private logger: (message: string, level?: 'log' | 'error' | 'warn') => void

  constructor(options: LangGraphClientOptions = {}) {
    const baseUrl = options.baseUrl || 'http://localhost:1100'
    this.wsUrl = baseUrl.replace('http://', 'ws://').replace('https://', 'wss://')
    this.logger = options.logger || ((msg, level = 'log') => {
      if (level === 'error') console.error(msg)
      else if (level === 'warn') console.warn(msg)
      else console.log(msg)
    })
  }

  private _generateConversationId(): string {
    return `conv-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
  }

  private async _waitForServer(maxRetries = 10, delayMs = 1000): Promise<boolean> {
    const httpUrl = this.wsUrl.replace('ws://', 'http://').replace('wss://', 'https://')
    this.logger(`[LangGraphClient] Checking server at ${httpUrl}/health...`)

    for (let i = 0; i < maxRetries; i++) {
      try {
        const response = await fetch(`${httpUrl}/health`, {
          method: 'GET',
          signal: AbortSignal.timeout(2000)
        })

        if (response.ok) {
          this.logger(`[LangGraphClient] ✅ Server ready (attempt ${i + 1})`)
          return true
        }
      } catch {
        this.logger(`[LangGraphClient] Server not ready (attempt ${i + 1}/${maxRetries})`)
      }

      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs))
      }
    }

    return false
  }

  private async _connect(conversationId: string): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return
    }

    const url = `${this.wsUrl}/sockets/langgraph/${conversationId}`

    return new Promise((resolve, reject) => {
      this.logger(`[LangGraphClient] Connecting to ${url}`)

      this.ws = new WebSocket(url)

      this.ws.onopen = () => {
        this.logger('[LangGraphClient] ✅ WebSocket connected')
        resolve()
      }

      this.ws.onerror = () => {
        this.logger('[LangGraphClient] ❌ WebSocket error', 'error')
        reject(new Error('WebSocket connection failed'))
      }

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as LangGraphEvent
          this.logger(`[LangGraphClient] 📨 Event: ${data.event} (${data.name || 'N/A'})`)

          if (this.resolveNext) {
            this.resolveNext(data)
            this.resolveNext = null
          } else {
            this.messageQueue.push(data)
          }
        } catch (error) {
          this.logger(`[LangGraphClient] Parse error: ${error}`, 'error')
        }
      }

      this.ws.onclose = () => {
        this.logger('[LangGraphClient] WebSocket closed')
        this.ws = null
      }

      setTimeout(() => {
        if (this.ws?.readyState !== WebSocket.OPEN) {
          reject(new Error('WebSocket connection timeout'))
        }
      }, 10000)
    })
  }

  private async _getNextEvent(timeoutMs: number): Promise<LangGraphEvent | null> {
    if (this.messageQueue.length > 0) {
      return this.messageQueue.shift()!
    }

    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        if (this.resolveNext === resolve) {
          this.resolveNext = null
        }
        resolve(null)
      }, timeoutMs)

      this.resolveNext = (event) => {
        clearTimeout(timer)
        this.resolveNext = null
        resolve(event)
      }
    })
  }

  /**
   * Send message and stream response using LangGraph native events
   */
  async *streamChat(message: string, abortSignal?: AbortSignal): AsyncIterable<LangGraphChunk> {
    try {
      const serverReady = await this._waitForServer()
      if (!serverReady) {
        yield { type: 'error', content: 'Server not responding' }
        return
      }

      if (!this.conversationId) {
        this.conversationId = this._generateConversationId()
        this.logger(`[LangGraphClient] New conversation: ${this.conversationId}`)
      }

      await this._connect(this.conversationId)

      // Wait for connection ack
      const ack = await this._getNextEvent(5000)
      if (ack) {
        this.logger('[LangGraphClient] Connection acknowledged')
      }

      // Send message
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ content: message }))
        this.logger(`[LangGraphClient] 📤 Sent: ${message.substring(0, 50)}...`)
      } else {
        yield { type: 'error', content: 'WebSocket not connected' }
        return
      }

      // Stream events
      let streamingContent = ''

      let noEventCount = 0
      const MAX_NO_EVENT = 60
      const EVENT_TIMEOUT = 3000

      while (true) {
        if (abortSignal?.aborted) {
          this.logger('[LangGraphClient] Aborted by user')
          this.disconnect()
          break
        }

        const event = await this._getNextEvent(EVENT_TIMEOUT)

        if (!event) {
          noEventCount++
          if (noEventCount % 10 === 0) {
            this.logger(`[LangGraphClient] ⏳ Waiting for response (${noEventCount * 3}s / ${MAX_NO_EVENT * 3}s max)`)
          }
          if (noEventCount >= MAX_NO_EVENT) {
            this.logger('[LangGraphClient] 🏁 Stream complete (timeout after 3 minutes)')
            yield { type: 'completion', content: '' }
            break
          }
          continue
        }

        noEventCount = 0

        yield {
          type: 'event',
          content: event,
          metadata: { event, source: event.source }
        }

        switch (event.event) {
          case 'connection_ack':
            this.logger('[LangGraphClient] 🔗 Connection acknowledged')
            break

          case 'error':
            const errorMsg = event.data?.error || 'Unknown error'
            this.logger(`[LangGraphClient] ❌ Server error: ${errorMsg}`, 'error')
            yield { type: 'error', content: errorMsg }
            break

          case 'on_chat_model_stream':
            const chunk = event.data?.chunk || ''
            streamingContent = event.data?.content || (streamingContent + chunk)
            yield {
              type: 'text',
              content: chunk,
              metadata: {
                source: event.source,
                streaming: true,
                fullContent: streamingContent
              }
            }
            break

          case 'on_chat_model_end':
            const finalContent = event.data?.content || streamingContent
            if (finalContent) {
              yield {
                type: 'text',
                content: finalContent,
                metadata: {
                  source: event.source,
                  streaming: false
                }
              }
            }
            streamingContent = ''
            break

          case 'on_tool_start':
            this.logger(`[LangGraphClient] 🔧 Tool start: ${event.name}`)
            yield {
              type: 'tool_start',
              content: `Calling ${event.name}...`,
              metadata: {
                event,
                toolName: event.name,
                toolInput: event.data?.input,
                source: event.source
              }
            }
            break

          case 'on_tool_end':
            this.logger(`[LangGraphClient] ✅ Tool end: ${event.name}`)
            const toolOutput = event.data?.output
            yield {
              type: 'tool_end',
              content: toolOutput,
              metadata: {
                event,
                toolName: event.name,
                toolOutput: toolOutput,
                source: event.source
              }
            }
            break

          case 'on_chain_end':
            const isFinalChainEnd = event.data?.final === true ||
              (event.source === 'langgraph' && !event.name)

            if (isFinalChainEnd) {
              this.logger('[LangGraphClient] 🏁 FINAL chain end - graph execution complete')
              yield { type: 'completion', content: '' }
              return
            } else {
              this.logger(`[LangGraphClient] 📍 Intermediate chain end: ${event.name || 'unnamed'} (source: ${event.source})`)
            }
            break
        }
      }
    } catch (error) {
      this.logger(`[LangGraphClient] Error: ${error}`, 'error')
      yield { type: 'error', content: String(error) }
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.messageQueue = []
    this.resolveNext = null
    this.conversationId = null
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
  }

  getConversationId(): string | null {
    return this.conversationId
  }

  setConversationId(id: string | null): void {
    this.conversationId = id
  }
}

