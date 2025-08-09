'use client'

import React from 'react'
import { useCalendarStore } from '@/store/calendar'
import { useTaskStore } from '@/store/tasks'
import {
  format,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isToday,
  addDays,
} from 'date-fns'
import { enUS } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { EventItem } from './event-item'

interface WeekViewProps {
  date: Date
  onEditEvent?: (eventId: string) => void
}

export function WeekView({ date, onEditEvent }: WeekViewProps) {
  const { timeBlocks, setSelectedDate, setViewMode } = useCalendarStore()
  const { tasks } = useTaskStore()

  const weekStart = startOfWeek(date, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(date, { weekStartsOn: 1 })
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })

  const hours = Array.from({ length: 24 }, (_, i) => i)

  const getEventsForDay = (day: Date) => {
    const dayStr = format(day, 'yyyy-MM-dd')
    return timeBlocks.filter(block => block.date === dayStr)
  }

  const getTasksForDay = (day: Date) => {
    const dayStr = format(day, 'yyyy-MM-dd')
    return tasks.filter(task => task.due_date === dayStr)
  }

  const handleDayClick = (day: Date) => {
    setSelectedDate(day)
    setViewMode('day')
  }

  return (
    <div className="bg-background">
      {/* Week Header */}
      <div className="grid grid-cols-8 border-b">
        <div className="text-muted-foreground border-r p-3 text-sm font-medium">Czas</div>
        {weekDays.map(day => {
          const isDayToday = isToday(day)
          const isSelected = isSameDay(day, date)

          return (
            <div
              key={day.toISOString()}
              className={cn(
                'hover:bg-muted/50 cursor-pointer border-r p-3 text-center transition-colors last:border-r-0',
                isSelected && 'bg-primary/10',
                isDayToday && 'border-blue-200 bg-blue-50'
              )}
              onClick={() => handleDayClick(day)}
            >
              <div className="space-y-1">
                <div className={cn('text-sm font-medium', isDayToday && 'text-blue-600')}>
                  {format(day, 'EEE', { locale: enUS })}
                </div>
                <div className={cn('text-lg', isDayToday && 'font-bold text-blue-600')}>
                  {format(day, 'd')}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Week Grid */}
      <div className="grid grid-cols-8">
        {/* Time Column */}
        <div className="border-r">
          {hours.map(hour => (
            <div key={hour} className="text-muted-foreground h-16 border-b p-2 text-xs">
              {hour.toString().padStart(2, '0')}:00
            </div>
          ))}
        </div>

        {/* Day Columns */}
        {weekDays.map(day => {
          const dayEvents = getEventsForDay(day)
          const dayTasks = getTasksForDay(day)

          return (
            <div key={day.toISOString()} className="border-r last:border-r-0">
              {hours.map(hour => (
                <div key={`${day.toISOString()}-${hour}`} className="relative h-16 border-b p-1">
                  {/* Events for this hour */}
                  {dayEvents
                    .filter(event => {
                      const eventStart = new Date(event.start_time)
                      return eventStart.getHours() === hour
                    })
                    .map(event => (
                      <EventItem
                        key={event.id}
                        event={event}
                        compact
                        onClick={() => onEditEvent?.(event.id)}
                      />
                    ))}
                </div>
              ))}

              {/* Tasks indicator at bottom */}
              {dayTasks.length > 0 && (
                <div className="absolute bottom-1 right-1 rounded bg-orange-500 px-1 text-xs text-white">
                  {dayTasks.length}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default WeekView
