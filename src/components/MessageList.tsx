/**
 * MessageList - Displays list of chat messages and events
 */

import React from 'react'
import { EventCard } from './EventCard'
import type { ChatEvent, WidgetRegistry } from '../types'

export interface MessageListProps {
  events: ChatEvent[]
  widgets?: WidgetRegistry
  useDefaultWidgets?: boolean
  renderEvent?: (event: ChatEvent) => React.ReactNode
  className?: string
}

export function MessageList({
  events,
  widgets,
  useDefaultWidgets = true,
  renderEvent,
  className
}: MessageListProps) {
  if (events.length === 0) {
    return null
  }

  return (
    <div className={className}>
      {events.map((event) => {
        if (renderEvent) {
          return <React.Fragment key={event.id}>{renderEvent(event)}</React.Fragment>
        }

        return (
          <EventCard
            key={event.id}
            event={event}
            widgets={widgets}
            useDefaultWidgets={useDefaultWidgets}
          />
        )
      })}
    </div>
  )
}

