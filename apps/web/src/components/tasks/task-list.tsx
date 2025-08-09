'use client'

import React from 'react'
import { useTaskStore, Task } from '@/store/tasks'
import { TaskItem } from './task-item'
import { TaskFilters } from './task-filters'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

interface TaskListProps {
  onCreateTask?: () => void
  onEditTask?: (task: Task) => void
}

function TaskList({ onCreateTask, onEditTask }: TaskListProps) {
  const { tasks, loading, error, fetchTasks, filteredTasks } = useTaskStore()
  const [filters, setFilters] = React.useState({
    completed: undefined as boolean | undefined,
    priority: undefined as 'low' | 'medium' | 'high' | undefined,
    category: undefined as string | undefined,
    search: '',
    dueDate: undefined as 'overdue' | 'today' | 'upcoming' | undefined,
  })

  React.useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const displayTasks = filteredTasks(filters)

  if (loading && tasks.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center">
        <div className="border-primary h-8 w-8 animate-spin rounded-full border-b-2" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="border-destructive bg-destructive/10 rounded-md border p-4">
        <p className="text-destructive text-sm">Error loading tasks: {error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Tasks</h2>
        {onCreateTask && (
          <Button onClick={onCreateTask} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </Button>
        )}
      </div>

      <TaskFilters filters={filters} onChange={setFilters} />

      {displayTasks.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-muted-foreground">
            {tasks.length === 0
              ? 'No tasks yet. Create your first task to get started!'
              : 'No tasks match your current filters.'}
          </p>
          {tasks.length === 0 && onCreateTask && (
            <Button onClick={onCreateTask} variant="outline" className="mt-4">
              <Plus className="mr-2 h-4 w-4" />
              Create First Task
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {displayTasks.map(task => (
            <TaskItem key={task.id} task={task} onEdit={onEditTask} />
          ))}
        </div>
      )}

      {loading && tasks.length > 0 && (
        <div className="flex justify-center py-4">
          <div className="border-primary h-4 w-4 animate-spin rounded-full border-b-2" />
        </div>
      )}
    </div>
  )
}

export { TaskList }
export default TaskList
