'use client'

import React from 'react'
import { Task, useTaskStore } from '@/store/tasks'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calendar, Edit, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/lib/utils'

interface TaskItemProps {
  task: Task
  onEdit?: (task: Task) => void
}

const priorityColors = {
  low: 'bg-green-100 text-green-800 border-green-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  high: 'bg-red-100 text-red-800 border-red-200',
}

const priorityLabels = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export function TaskItem({ task, onEdit }: TaskItemProps) {
  const { toggleTask, deleteTask, categories } = useTaskStore()
  const [isDeleting, setIsDeleting] = React.useState(false)

  const category = categories.find(c => c.id === task.category_id)

  const handleToggle = async () => {
    await toggleTask(task.id)
  }

  const handleDelete = async () => {
    if (isDeleting) return
    setIsDeleting(true)
    try {
      await deleteTask(task.id)
    } finally {
      setIsDeleting(false)
    }
  }

  const getDueDateStatus = () => {
    if (!task.due_date) return null

    const today = new Date()
    const dueDate = new Date(task.due_date)
    const todayStr = today.toISOString().split('T')[0]
    const dueDateStr = dueDate.toISOString().split('T')[0]

    if (dueDate < today && dueDateStr !== todayStr) {
      return 'overdue'
    } else if (dueDateStr === todayStr) {
      return 'today'
    } else {
      return 'upcoming'
    }
  }

  const dueDateStatus = getDueDateStatus()

  return (
    <div
      className={cn(
        'rounded-lg border p-4 transition-colors',
        task.completed && 'bg-muted/50',
        dueDateStatus === 'overdue' && !task.completed && 'border-red-200 bg-red-50'
      )}
    >
      <div className="flex items-start gap-3">
        <Checkbox checked={task.completed} onChange={handleToggle} className="mt-1" />

        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={cn(
                'font-medium leading-tight',
                task.completed && 'text-muted-foreground line-through'
              )}
            >
              {task.title}
            </h3>

            <div className="flex items-center gap-2">
              <Badge variant="outline" className={priorityColors[task.priority]}>
                {priorityLabels[task.priority]}
              </Badge>

              {onEdit && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(task)}
                  className="h-8 w-8 p-0"
                  aria-label={`Edit task: ${task.title}`}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              )}

              <Button
                variant="ghost"
                size="sm"
                onClick={handleDelete}
                disabled={isDeleting}
                className="text-destructive hover:text-destructive h-8 w-8 p-0"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {task.description && (
            <p className={cn('text-muted-foreground text-sm', task.completed && 'line-through')}>
              {task.description}
            </p>
          )}

          <div className="text-muted-foreground flex items-center gap-4 text-sm">
            {task.due_date && (
              <div
                className={cn(
                  'flex items-center gap-1',
                  dueDateStatus === 'overdue' && !task.completed && 'text-red-600',
                  dueDateStatus === 'today' && !task.completed && 'text-orange-600'
                )}
              >
                <Calendar className="h-3 w-3" />
                <span>{formatDate(new Date(task.due_date))}</span>
              </div>
            )}

            {category && (
              <Badge
                variant="outline"
                style={{ backgroundColor: category.color + '20', borderColor: category.color }}
                className="text-xs"
              >
                {category.name}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaskItem
