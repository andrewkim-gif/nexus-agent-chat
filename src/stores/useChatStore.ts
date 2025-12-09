/**
 * Chat Store - Zustand store for chat state management
 */

import { create } from 'zustand'
import type { ChatMessage, ChatEvent, ChatState } from '../types/chat'

interface ChatStore extends ChatState {
  // Additional state
  isConnected: boolean

  // Actions
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void
  updateMessage: (id: string, updates: Partial<ChatMessage>) => void
  addEvent: (event: Omit<ChatEvent, 'id'>) => void
  updateEvent: (id: string, updates: Partial<ChatEvent>) => void
  clearMessages: () => void
  clearEvents: () => void
  setProcessing: (processing: boolean) => void
  setConnected: (connected: boolean) => void
  setError: (error: string | null) => void
  setConversationId: (id: string | null) => void
  reset: () => void
}

const initialState: ChatState & { isConnected: boolean } = {
  messages: [],
  events: [],
  isProcessing: false,
  error: null,
  conversationId: null,
  isConnected: false
}

export const useChatStore = create<ChatStore>((set) => ({
  ...initialState,
  isConnected: false,

  addMessage: (message) => {
    set((state) => ({
      messages: [
        ...state.messages,
        {
          ...message,
          id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          timestamp: new Date()
        }
      ]
    }))
  },

  updateMessage: (id, updates) => {
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg.id === id ? { ...msg, ...updates } : msg
      )
    }))
  },

  addEvent: (event) => {
    set((state) => ({
      events: [
        ...state.events,
        {
          ...event,
          id: `event-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
        }
      ]
    }))
  },

  updateEvent: (id, updates) => {
    set((state) => ({
      events: state.events.map((event) =>
        event.id === id ? { ...event, ...updates } : event
      )
    }))
  },

  clearMessages: () => set({ messages: [] }),

  clearEvents: () => set({ events: [] }),

  setProcessing: (processing) => set({ isProcessing: processing }),

  setConnected: (connected) => set({ isConnected: connected }),

  setError: (error) => set({ error }),

  setConversationId: (id) => set({ conversationId: id }),

  reset: () => set(initialState)
}))

