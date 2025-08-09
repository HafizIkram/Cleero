'use client'

import React from 'react'
import { useCalendarStore } from '@/store/calendar'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Calendar, Plus } from 'lucide-react'
import { format, addDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns'
import { enUS } from 'date-fns/locale'
import { MonthView } from './month-view'
import { WeekView } from './week-view'
import { DayView } from './day-view'

interface CalendarViewProps {
  onCreateEvent?: () => void
  onEditEvent?: (eventId: string) => void
}

export function CalendarView({ onCreateEvent, onEditEvent }: CalendarViewProps) {
  const {
    selectedDate,
    viewMode,
    setSelectedDate,
    setViewMode,
    goToToday,
    goToPrevious,
    goToNext,
    fetchTimeBlocks,
    fetchDailyPlans,
  } = useCalendarStore()

  React.useEffect(() => {
    // Fetch data based on current view mode and selected date
    const fetchData = () => {
      let startDate: string
      let endDate: string

      switch (viewMode) {
        case 'day':
          startDate = format(selectedDate, 'yyyy-MM-dd')
          endDate = startDate
          break
        case 'week':
          startDate = format(startOfWeek(selectedDate, { weekStartsOn: 1 }), 'yyyy-MM-dd')
          endDate = format(endOfWeek(selectedDate, { weekStartsOn: 1 }), 'yyyy-MM-dd')
          break
        case 'month':
          startDate = format(startOfMonth(selectedDate), 'yyyy-MM-dd')
          endDate = format(endOfMonth(selectedDate), 'yyyy-MM-dd')
          break
      }

      fetchTimeBlocks(startDate, endDate)
      fetchDailyPlans(startDate, endDate)
    }

    fetchData()
  }, [selectedDate, viewMode, fetchTimeBlocks, fetchDailyPlans])

  const getDateRangeLabel = () => {
    switch (viewMode) {
      case 'day':
        return format(selectedDate, 'EEEE, d MMMM yyyy', { locale: enUS })
      case 'week':
        const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 })
        const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 })
        return `${format(weekStart, 'd MMM', { locale: enUS })} - ${format(weekEnd, 'd MMM yyyy', { locale: enUS })}`
      case 'month':
        return format(selectedDate, 'MMMM yyyy', { locale: enUS })
    }
  }

  const renderView = () => {
    switch (viewMode) {
      case 'day':
        return <DayView date={selectedDate} onEditEvent={onEditEvent} />
      case 'week':
        return <WeekView date={selectedDate} onEditEvent={onEditEvent} />
      case 'month':
        return <MonthView date={selectedDate} onEditEvent={onEditEvent} />
    }
  }

  return (
    <div className="space-y-4">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Calendar</h1>

          {/* View Mode Buttons */}
          <div className="flex rounded-lg border">
            <Button
              variant={viewMode === 'month' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('month')}
              className="rounded-l-lg rounded-r-none"
            >
              Month
            </Button>
            <Button
              variant={viewMode === 'week' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('week')}
              className="rounded-none"
            >
              Week
            </Button>
            <Button
              variant={viewMode === 'day' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('day')}
              className="rounded-l-none rounded-r-lg"
            >
              Day
            </Button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={goToToday}>
            <Calendar className="mr-2 h-4 w-4" />
            Today
          </Button>

          {onCreateEvent && (
            <Button onClick={onCreateEvent}>
              <Plus className="mr-2 h-4 w-4" />
              New Event
            </Button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToPrevious}>
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <h2 className="min-w-[200px] text-center text-lg font-semibold">{getDateRangeLabel()}</h2>

          <Button variant="outline" size="sm" onClick={goToNext}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Quick Date Jump */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSelectedDate(new Date())}
          className="text-muted-foreground"
        >
          {format(new Date(), 'd MMM yyyy', { locale: enUS })}
        </Button>
      </div>

      {/* Calendar View */}
      <div className="rounded-lg border">{renderView()}</div>
    </div>
  )
}

export default CalendarView
