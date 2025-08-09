'use client'

import React from 'react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Search, X } from 'lucide-react'

interface TaskFiltersProps {
  filters: {
    completed?: boolean
    priority?: 'low' | 'medium' | 'high'
    category?: string
    search: string
    dueDate?: 'overdue' | 'today' | 'upcoming'
  }
  onChange: (filters: any) => void
}

export function TaskFilters({ filters, onChange }: TaskFiltersProps) {
  const hasActiveFilters = Object.values(filters).some(value => value !== undefined && value !== '')

  const clearFilters = () => {
    onChange({
      completed: undefined,
      priority: undefined,
      category: undefined,
      search: '',
      dueDate: undefined,
    })
  }

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Filters</h3>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X className="mr-2 h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <label htmlFor="search-input" className="text-sm font-medium">
            Search
          </label>
          <div className="relative">
            <Search className="text-muted-foreground absolute left-3 top-3 h-4 w-4" />
            <Input
              id="search-input"
              placeholder="Search tasks..."
              value={filters.search}
              onChange={e => onChange({ ...filters, search: e.target.value })}
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Status</label>
          <Select
            value={
              filters.completed === undefined ? 'all' : filters.completed ? 'completed' : 'pending'
            }
            onValueChange={value => {
              const completed = value === 'all' ? undefined : value === 'completed'
              onChange({ ...filters, completed })
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tasks</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Priority</label>
          <Select
            value={filters.priority || 'all'}
            onValueChange={value => {
              const priority = value === 'all' ? undefined : (value as 'low' | 'medium' | 'high')
              onChange({ ...filters, priority })
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Due Date</label>
          <Select
            value={filters.dueDate || 'all'}
            onValueChange={value => {
              const dueDate =
                value === 'all' ? undefined : (value as 'overdue' | 'today' | 'upcoming')
              onChange({ ...filters, dueDate })
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Dates</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
              <SelectItem value="today">Due Today</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}

export default TaskFilters
