'use client'

import React from 'react'
import { useCalendarStore } from '@/store/calendar'
import { useTaskStore } from '@/store/tasks'
import { format, isSameDay, isToday } from 'date-fns'
import { enUS } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { EventItem } from './event-item'
import { Badge } from '@/components/ui/badge'
import { Clock, CheckCircle, Circle } from 'lucide-react'

interface DayViewProps {
  date: Date
  onEditEvent?: (eventId: string) => void
}

export function DayView({ date, onEditEvent }: DayViewProps) {
  const { timeBlocks, getDailyPlan } = useCalendarStore()
  const { tasks } = useTaskStore()

  const dayStr = format(date, 'yyyy-MM-dd')
  const dayEvents = timeBlocks.filter(block => block.date === dayStr)
  const dayTasks = tasks.filter(task => task.due_date === dayStr)
  const dailyPlan = getDailyPlan(dayStr)

  const hours = Array.from({ length: 24 }, (_, i) => i)
  const isDayToday = isToday(date)

  const getEventsForHour = (hour: number) => {
    return dayEvents.filter(event => {
      const eventStart = new Date(event.start_time)
      return eventStart.getHours() === hour
    })
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <div className="bg-background">
      {/* Day Header */}
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              {format(date, 'EEEE, d MMMM yyyy', { locale: enUS })}
              {isDayToday && (
                <Badge variant="secondary" className="ml-2">
                  Today
                </Badge>
              )}
            </h2>

            {/* Day Summary */}
            <div className="text-muted-foreground mt-2 flex items-center gap-4 text-sm">
              <span>{dayEvents.length} events</span>
              <span>{dayTasks.length} tasks</span>
              {dayTasks.filter(t => t.completed).length > 0 && (
                <span>{dayTasks.filter(t => t.completed).length} completed</span>
              )}
            </div>
          </div>
        </div>

        {/* Daily Plan Summary */}
        {dailyPlan && (
          <div className="bg-muted/50 mt-4 rounded-lg p-3">
            {dailyPlan.goals && (
              <div className="mb-2">
                <strong className="text-sm">Daily goals:</strong>
                <p className="text-muted-foreground mt-1 text-sm">{dailyPlan.goals}</p>
              </div>
            )}

            <div className="flex gap-4">
              {dailyPlan.mood_rating && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Mood:</span>{' '}
                  <span>{dailyPlan.mood_rating}/5</span>
                </div>
              )}
              {dailyPlan.energy_rating && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Energy:</span>{' '}
                  <span>{dailyPlan.energy_rating}/5</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex">
        {/* Time Schedule */}
        <div className="flex-1 border-r">
          <div className="bg-background sticky top-0 border-b p-3 font-medium">Harmonogram</div>

          <div className="space-y-0">
            {hours.map(hour => {
              const hourEvents = getEventsForHour(hour)

              return (
                <div
                  key={hour}
                  className={cn(
                    'flex min-h-[60px] border-b',
                    isDayToday && hour === new Date().getHours() && 'bg-blue-50'
                  )}
                >
                  {/* Time */}
                  <div className="text-muted-foreground bg-muted/30 w-20 border-r p-3 text-sm">
                    {hour.toString().padStart(2, '0')}:00
                  </div>

                  {/* Events */}
                  <div className="flex-1 p-2">
                    {hourEvents.length > 0 ? (
                      <div className="space-y-2">
                        {hourEvents.map(event => (
                          <EventItem
                            key={event.id}
                            event={event}
                            onClick={() => onEditEvent?.(event.id)}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="text-muted-foreground text-sm italic">No events</div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Tasks Sidebar */}
        <div className="w-80">
          <div className="bg-background sticky top-0 border-b p-3 font-medium">Tasks for Today</div>

          <div className="space-y-3 p-3">
            {dayTasks.length > 0 ? (
              dayTasks.map(task => (
                <div key={task.id} className="flex items-start gap-3 rounded-lg border p-3">
                  <button className="mt-1">
                    {task.completed ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <Circle className="text-muted-foreground h-4 w-4" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <h4
                      className={cn(
                        'text-sm font-medium',
                        task.completed && 'text-muted-foreground line-through'
                      )}
                    >
                      {task.title}
                    </h4>

                    {task.description && (
                      <p className="text-muted-foreground mt-1 text-xs">{task.description}</p>
                    )}

                    <div className="mt-2 flex items-center gap-2">
                      <Badge variant="outline" className={getPriorityColor(task.priority)}>
                        {task.priority === 'high'
                          ? 'High'
                          : task.priority === 'medium'
                            ? 'Medium'
                            : 'Low'}
                      </Badge>

                      {task.due_date && (
                        <div className="text-muted-foreground flex items-center gap-1 text-xs">
                          <Clock className="h-3 w-3" />
                          <span>Due</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-muted-foreground py-8 text-center">
                <Circle className="mx-auto mb-2 h-8 w-8" />
                <p>No tasks for this day</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DayView
