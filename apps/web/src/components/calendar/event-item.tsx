'use client'

import React from 'react'
import { TimeBlock } from '@/store/calendar'
import { format } from 'date-fns'
import { enUS } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { Clock, Edit2 } from 'lucide-react'

interface EventItemProps {
  event: TimeBlock
  compact?: boolean
  onClick?: () => void
}

export function EventItem({ event, compact = false, onClick }: EventItemProps) {
  const startTime = new Date(event.start_time)
  const endTime = new Date(event.end_time)

  if (compact) {
    return (
      <div
        className={cn(
          'cursor-pointer truncate rounded px-2 py-1 text-xs transition-colors hover:opacity-80',
          'border-l-4'
        )}
        style={{
          backgroundColor: `${event.color}20`,
          borderColor: event.color,
          color: event.color,
        }}
        onClick={onClick}
        title={`${event.title}\n${format(startTime, 'HH:mm')} - ${format(endTime, 'HH:mm')}`}
      >
        {event.title}
      </div>
    )
  }

  return (
    <div
      className={cn(
        'cursor-pointer rounded-lg border p-3 transition-colors hover:shadow-md',
        'bg-white'
      )}
      style={{
        borderColor: event.color,
        borderLeftWidth: '4px',
      }}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-medium" style={{ color: event.color }}>
            {event.title}
          </h3>

          {event.description && (
            <p className="text-muted-foreground mt-1 line-clamp-2 text-sm">{event.description}</p>
          )}

          <div className="text-muted-foreground mt-2 flex items-center gap-1 text-sm">
            <Clock className="h-3 w-3" />
            <span>
              {format(startTime, 'HH:mm', { locale: enUS })} -{' '}
              {format(endTime, 'HH:mm', { locale: enUS })}
            </span>
          </div>
        </div>

        <Edit2 className="text-muted-foreground h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
    </div>
  )
}

export default EventItem
