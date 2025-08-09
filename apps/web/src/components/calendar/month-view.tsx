'use client'

import React from 'react'
import { useCalendarStore } from '@/store/calendar'
import { useTaskStore } from '@/store/tasks'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns'
import { pl } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { EventItem } from './event-item'

interface MonthViewProps {
  date: Date
  onEditEvent?: (eventId: string) => void
}

export function MonthView({ date, onEditEvent }: MonthViewProps) {
  const { timeBlocks, setSelectedDate, setViewMode } = useCalendarStore()
  const { tasks } = useTaskStore()

  const monthStart = startOfMonth(date)
  const monthEnd = endOfMonth(date)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })

  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  })

  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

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
      {/* Month Header with Weekdays */}
      <div className="grid grid-cols-7 border-b">
        {weekdays.map(day => (
          <div
            key={day}
            className="text-muted-foreground border-r p-2 text-center text-sm font-medium last:border-r-0"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7">
        {calendarDays.map(day => {
          const dayEvents = getEventsForDay(day)
          const dayTasks = getTasksForDay(day)
          const isCurrentMonth = isSameMonth(day, date)
          const isSelected = isSameDay(day, date)
          const isDayToday = isToday(day)

          return (
            <div
              key={day.toISOString()}
              className={cn(
                'hover:bg-muted/50 min-h-[120px] cursor-pointer border-b border-r p-2 transition-colors last:border-r-0',
                !isCurrentMonth && 'text-muted-foreground bg-muted/30',
                isSelected && 'bg-primary/10',
                isDayToday && 'border-blue-200 bg-blue-50'
              )}
              onClick={() => handleDayClick(day)}
            >
              {/* Day Number */}
              <div className="mb-1 flex items-center justify-between">
                <span
                  className={cn(
                    'text-sm font-medium',
                    isDayToday && 'font-bold text-blue-600',
                    !isCurrentMonth && 'text-muted-foreground'
                  )}
                >
                  {format(day, 'd')}
                </span>

                {/* Indicators */}
                <div className="flex gap-1">
                  {dayTasks.length > 0 && (
                    <div
                      className="h-2 w-2 rounded-full bg-orange-500"
                      title={`${dayTasks.length} tasks`}
                    />
                  )}
                  {dayEvents.length > 0 && (
                    <div
                      className="h-2 w-2 rounded-full bg-blue-500"
                      title={`${dayEvents.length} events`}
                    />
                  )}
                </div>
              </div>

              {/* Events */}
              <div className="space-y-1">
                {dayEvents.slice(0, 3).map(event => (
                  <EventItem
                    key={event.id}
                    event={event}
                    compact
                    onClick={() => onEditEvent?.(event.id)}
                  />
                ))}

                {/* Show count if more events */}
                {dayEvents.length > 3 && (
                  <div className="text-muted-foreground text-xs">+{dayEvents.length - 3} more</div>
                )}

                {/* Show overdue/due tasks */}
                {dayTasks.slice(0, 2).map(task => (
                  <div
                    key={task.id}
                    className={cn(
                      'truncate rounded px-1 py-0.5 text-xs',
                      task.completed
                        ? 'bg-green-100 text-green-700'
                        : isDayToday
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-red-100 text-red-700'
                    )}
                    title={task.title}
                  >
                    {task.title}
                  </div>
                ))}

                {dayTasks.length > 2 && (
                  <div className="text-muted-foreground text-xs">+{dayTasks.length - 2} tasks</div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default MonthView
