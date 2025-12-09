/**
 * MessageInput - Chat input component
 */

import React, { FormEvent } from 'react'
import { Send, Loader2, StopCircle } from 'lucide-react'
import { cn } from '../lib/utils'

export interface MessageInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: (message: string) => void
  onAbort?: () => void
  disabled?: boolean
  loading?: boolean
  placeholder?: string
  className?: string
}

export function MessageInput({
  value,
  onChange,
  onSubmit,
  onAbort,
  disabled = false,
  loading = false,
  placeholder = 'Ask anything...',
  className
}: MessageInputProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!value.trim() || disabled || loading) return
    onSubmit(value.trim())
    onChange('')
  }

  return (
    <form onSubmit={handleSubmit} className={cn('flex gap-2', className)}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled || loading}
        className={cn(
          'flex-1 px-3 py-2 text-sm rounded-lg',
          'bg-background border border-input',
          'text-foreground placeholder:text-muted-foreground',
          'focus:outline-none focus:ring-2 focus:ring-ring',
          'disabled:opacity-50 disabled:cursor-not-allowed'
        )}
      />
      {loading && onAbort && (
        <button
          type="button"
          onClick={onAbort}
          className={cn(
            'inline-flex items-center justify-center',
            'w-10 h-10 rounded-lg transition-colors',
            'bg-destructive/10 text-destructive',
            'hover:bg-destructive/20'
          )}
          title="Stop"
        >
          <StopCircle className="w-4 h-4" />
        </button>
      )}
      <button
        type="submit"
        disabled={disabled || loading || !value.trim()}
        className={cn(
          'inline-flex items-center justify-center gap-2',
          'px-4 py-2 text-sm font-medium rounded-lg',
          'bg-primary text-primary-foreground',
          'hover:bg-primary/90',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'transition-colors'
        )}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Send className="w-4 h-4" />
        )}
      </button>
    </form>
  )
}

