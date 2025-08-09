'use client'

import React from 'react'
import { Task, useTaskStore } from '@/store/tasks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Calendar, X } from 'lucide-react'

interface TaskFormProps {
  task?: Task
  onSave?: (task: Task) => void
  onCancel?: () => void
  onClose?: () => void
}

function TaskForm({ task, onSave, onCancel, onClose }: TaskFormProps) {
  const { createTask, updateTask, categories, loading } = useTaskStore()
  const [formData, setFormData] = React.useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || ('medium' as 'low' | 'medium' | 'high'),
    due_date: task?.due_date || '',
    category_id: task?.category_id || '',
  })
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required'
    }

    if (formData.due_date) {
      const dueDate = new Date(formData.due_date)
      if (isNaN(dueDate.getTime())) {
        newErrors.due_date = 'Invalid date format'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    try {
      if (task) {
        // Update existing task
        await updateTask(task.id, formData)
        onSave?.(task)
      } else {
        // Create new task
        const categoryId = formData.category_id === 'no-category' ? undefined : formData.category_id
        await createTask({
          ...formData,
          category_id: categoryId,
          completed: false,
        })
      }

      // Reset form
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        due_date: '',
        category_id: '',
      })

      onClose?.()
    } catch (error) {
      console.error('Failed to save task:', error)
    }
  }

  const handleCancel = () => {
    setFormData({
      title: task?.title || '',
      description: task?.description || '',
      priority: task?.priority || 'medium',
      due_date: task?.due_date || '',
      category_id: task?.category_id || '',
    })
    setErrors({})
    onCancel?.()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{task ? 'Edit Task' : 'Create New Task'}</h3>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose} type="button">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={e => setFormData({ ...formData, title: e.target.value })}
          placeholder="Enter task title..."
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
          placeholder="Enter task description..."
          rows={3}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <Select
            value={formData.priority}
            onValueChange={value =>
              setFormData({ ...formData, priority: value as 'low' | 'medium' | 'high' })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="due_date">Due Date</Label>
          <div className="relative">
            <Input
              id="due_date"
              type="date"
              value={formData.due_date}
              onChange={e => setFormData({ ...formData, due_date: e.target.value })}
              className={errors.due_date ? 'border-destructive' : ''}
            />
            <Calendar className="text-muted-foreground pointer-events-none absolute right-3 top-3 h-4 w-4" />
          </div>
          {errors.due_date && <p className="text-destructive text-sm">{errors.due_date}</p>}
        </div>
      </div>

      {categories.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select
            value={formData.category_id}
            onValueChange={value => setFormData({ ...formData, category_id: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a category..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="no-category">No Category</SelectItem>
              {categories.map(category => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={handleCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
        </Button>
      </div>
    </form>
  )
}

export { TaskForm }
export default TaskForm
