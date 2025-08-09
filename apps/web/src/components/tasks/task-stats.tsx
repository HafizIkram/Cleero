'use client'

import React from 'react'
import { useTaskStore } from '@/store/tasks'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, Circle, TrendingUp, Calendar } from 'lucide-react'

export function TaskStats() {
  const { tasks } = useTaskStore()

  const stats = React.useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter(task => task.completed).length
    const pending = total - completed
    const overdue = tasks.filter(task => {
      if (!task.due_date || task.completed) return false
      const today = new Date()
      const dueDate = new Date(task.due_date)
      return dueDate < today
    }).length

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

    const priorityStats = {
      high: tasks.filter(task => task.priority === 'high' && !task.completed).length,
      medium: tasks.filter(task => task.priority === 'medium' && !task.completed).length,
      low: tasks.filter(task => task.priority === 'low' && !task.completed).length,
    }

    return {
      total,
      completed,
      pending,
      overdue,
      completionRate,
      priorityStats,
    }
  }, [tasks])

  return (
    <div className="space-y-4">
      <h3 className="font-medium">Task Statistics</h3>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-lg border p-3 text-center">
          <div className="mb-2 flex items-center justify-center">
            <Circle className="text-muted-foreground h-5 w-5" />
          </div>
          <div className="text-2xl font-bold">{stats.total}</div>
          <div className="text-muted-foreground text-sm">Total Tasks</div>
        </div>

        <div className="rounded-lg border p-3 text-center">
          <div className="mb-2 flex items-center justify-center">
            <CheckCircle className="h-5 w-5 text-green-600" />
          </div>
          <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
          <div className="text-muted-foreground text-sm">Completed</div>
        </div>

        <div className="rounded-lg border p-3 text-center">
          <div className="mb-2 flex items-center justify-center">
            <TrendingUp className="h-5 w-5 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-blue-600">{stats.pending}</div>
          <div className="text-muted-foreground text-sm">Pending</div>
        </div>

        <div className="rounded-lg border p-3 text-center">
          <div className="mb-2 flex items-center justify-center">
            <Calendar className="h-5 w-5 text-red-600" />
          </div>
          <div className="text-2xl font-bold text-red-600">{stats.overdue}</div>
          <div className="text-muted-foreground text-sm">Overdue</div>
        </div>
      </div>

      <div className="rounded-lg border p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-medium">Completion Rate</span>
          <span className="text-2xl font-bold">{stats.completionRate}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-gray-200">
          <div
            className="h-2 rounded-full bg-green-600 transition-all duration-300"
            style={{ width: `${stats.completionRate}%` }}
          />
        </div>
      </div>

      {stats.pending > 0 && (
        <div className="rounded-lg border p-4">
          <h4 className="mb-3 font-medium">Pending by Priority</h4>
          <div className="space-y-2">
            {stats.priorityStats.high > 0 && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="destructive" className="w-16 justify-center">
                    High
                  </Badge>
                  <span className="text-sm">priority tasks</span>
                </div>
                <span className="font-medium">{stats.priorityStats.high}</span>
              </div>
            )}
            {stats.priorityStats.medium > 0 && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className="w-16 justify-center border-yellow-500 text-yellow-700"
                  >
                    Medium
                  </Badge>
                  <span className="text-sm">priority tasks</span>
                </div>
                <span className="font-medium">{stats.priorityStats.medium}</span>
              </div>
            )}
            {stats.priorityStats.low > 0 && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className="w-16 justify-center border-green-500 text-green-700"
                  >
                    Low
                  </Badge>
                  <span className="text-sm">priority tasks</span>
                </div>
                <span className="font-medium">{stats.priorityStats.low}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default TaskStats
