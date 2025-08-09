'use client'

import React from 'react'
import { useCalendarStore, TimeBlock } from '@/store/calendar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { X, Calendar as CalendarIcon, Clock } from 'lucide-react'
import { format } from 'date-fns'

interface EventFormProps {
  event?: TimeBlock
  initialDate?: string
  onSave?: (event: TimeBlock) => void
  onCancel?: () => void
  onClose?: () => void
}

const colorOptions = [
  { value: '#3b82f6', label: 'Blue' },
  { value: '#ef4444', label: 'Red' },
  { value: '#10b981', label: 'Green' },
  { value: '#f59e0b', label: 'Orange' },
  { value: '#8b5cf6', label: 'Purple' },
  { value: '#06b6d4', label: 'Cyan' },
  { value: '#f97316', label: 'Amber' },
  { value: '#84cc16', label: 'Lime' },
]

export function EventForm({ event, initialDate, onSave, onCancel, onClose }: EventFormProps) {
  const { createTimeBlock, updateTimeBlock, hasConflict, loading } = useCalendarStore()

  const [formData, setFormData] = React.useState({
    title: event?.title || '',
    description: event?.description || '',
    date: event?.date || initialDate || format(new Date(), 'yyyy-MM-dd'),
    start_time: event?.start_time ? format(new Date(event.start_time), 'HH:mm') : '09:00',
    end_time: event?.end_time ? format(new Date(event.end_time), 'HH:mm') : '10:00',
    color: event?.color || '#3b82f6',
  })

  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required'
    }

    if (!formData.date) {
      newErrors.date = 'Date is required'
    }

    if (!formData.start_time) {
      newErrors.start_time = 'Start time is required'
    }

    if (!formData.end_time) {
      newErrors.end_time = 'End time is required'
    }

    if (formData.start_time && formData.end_time) {
      const startTime = new Date(`${formData.date}T${formData.start_time}`)
      const endTime = new Date(`${formData.date}T${formData.end_time}`)

      if (endTime <= startTime) {
        newErrors.end_time = 'End time must be later than start time'
      }
    }

    // Check for conflicts
    if (formData.date && formData.start_time && formData.end_time) {
      const checkConflict = hasConflict({
        id: event?.id,
        date: formData.date,
        start_time: `${formData.date}T${formData.start_time}:00`,
        end_time: `${formData.date}T${formData.end_time}:00`,
      })

      if (checkConflict) {
        newErrors.time = 'This event conflicts with another event'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    try {
      const eventData = {
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        date: formData.date,
        start_time: `${formData.date}T${formData.start_time}:00`,
        end_time: `${formData.date}T${formData.end_time}:00`,
        color: formData.color,
      }

      if (event) {
        // Update existing event
        await updateTimeBlock(event.id, eventData)
        onSave?.(event)
      } else {
        // Create new event
        await createTimeBlock(eventData)
      }

      // Reset form
      setFormData({
        title: '',
        description: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        start_time: '09:00',
        end_time: '10:00',
        color: '#3b82f6',
      })

      onClose?.()
    } catch (error) {
      console.error('Failed to save event:', error)
      setErrors({ general: 'Failed to save event' })
    }
  }

  const handleCancel = () => {
    setFormData({
      title: event?.title || '',
      description: event?.description || '',
      date: event?.date || initialDate || format(new Date(), 'yyyy-MM-dd'),
      start_time: event?.start_time ? format(new Date(event.start_time), 'HH:mm') : '09:00',
      end_time: event?.end_time ? format(new Date(event.end_time), 'HH:mm') : '10:00',
      color: event?.color || '#3b82f6',
    })
    setErrors({})
    onCancel?.()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{event ? 'Edit Event' : 'New Event'}</h3>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose} type="button">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {errors.general && (
        <div className="bg-destructive/10 border-destructive/20 text-destructive rounded-md border p-3 text-sm">
          {errors.general}
        </div>
      )}

      {errors.time && (
        <div className="bg-destructive/10 border-destructive/20 text-destructive rounded-md border p-3 text-sm">
          {errors.time}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={e => setFormData({ ...formData, title: e.target.value })}
          placeholder="Enter event title..."
          className={errors.title ? 'border-destructive' : ''}
        />
        {errors.title && <p className="text-destructive text-sm">{errors.title}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={e => setFormData({ ...formData, description: e.target.value })}
          placeholder="Enter event description..."
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="date">Date *</Label>
        <div className="relative">
          <Input
            id="date"
            type="date"
            value={formData.date}
            onChange={e => setFormData({ ...formData, date: e.target.value })}
            className={errors.date ? 'border-destructive' : ''}
          />
          <CalendarIcon className="text-muted-foreground pointer-events-none absolute right-3 top-3 h-4 w-4" />
        </div>
        {errors.date && <p className="text-destructive text-sm">{errors.date}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start_time">Start Time *</Label>
          <div className="relative">
            <Input
              id="start_time"
              type="time"
              value={formData.start_time}
              onChange={e => setFormData({ ...formData, start_time: e.target.value })}
              className={errors.start_time ? 'border-destructive' : ''}
            />
            <Clock className="text-muted-foreground pointer-events-none absolute right-3 top-3 h-4 w-4" />
          </div>
          {errors.start_time && <p className="text-destructive text-sm">{errors.start_time}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="end_time">End Time *</Label>
          <div className="relative">
            <Input
              id="end_time"
              type="time"
              value={formData.end_time}
              onChange={e => setFormData({ ...formData, end_time: e.target.value })}
              className={errors.end_time ? 'border-destructive' : ''}
            />
            <Clock className="text-muted-foreground pointer-events-none absolute right-3 top-3 h-4 w-4" />
          </div>
          {errors.end_time && <p className="text-destructive text-sm">{errors.end_time}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Color</Label>
        <div className="flex flex-wrap gap-2">
          {colorOptions.map(color => (
            <button
              key={color.value}
              type="button"
              className={`h-8 w-8 rounded-full border-2 transition-all ${
                formData.color === color.value
                  ? 'scale-110 border-gray-800'
                  : 'border-gray-300 hover:scale-105'
              }`}
              style={{ backgroundColor: color.value }}
              onClick={() => setFormData({ ...formData, color: color.value })}
              title={color.label}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={handleCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : event ? 'Update' : 'Create Event'}
        </Button>
      </div>
    </form>
  )
}

export default EventForm
