/**
 * Configuration Types
 */

import type { WidgetRegistry } from './widgets'

export interface ToolInfo {
  name: string
  input: any
  output?: any
  source?: string
}

export interface ThemeConfig {
  primaryColor?: string
  secondaryColor?: string
  backgroundColor?: string
  textColor?: string
  fontFamily?: string
  borderRadius?: string
  spacing?: {
    small?: string
    medium?: string
    large?: string
  }
}

export interface ChatConfig {
  // 서버 설정
  serverUrl?: string
  conversationId?: string
  autoReconnect?: boolean
  reconnectDelay?: number
  
  // UI 설정
  theme?: ThemeConfig
  enableAutoScroll?: boolean
  enableMarkdown?: boolean
  maxMessages?: number
  
  // 기능 설정
  customWidgets?: WidgetRegistry
  logger?: (message: string, level?: 'log' | 'error' | 'warn') => void
  onMessage?: (message: import('./chat').ChatMessage) => void
  onError?: (error: Error) => void
  onToolStart?: (tool: ToolInfo) => void
  onToolEnd?: (tool: ToolInfo) => void
  onConnectionChange?: (connected: boolean) => void
}

