'use client'

import React from 'react'
import { AuthGuard, AuthPage } from '@/components/auth'
import { TaskList, TaskForm, TaskCategories, TaskStats } from '@/components/tasks'
import { Button } from '@/components/ui/button'
import { UserProfile } from '@/components/auth/user-profile'
import { Navigation } from '@/components/navigation'
import { Plus, BarChart3, Tags } from 'lucide-react'
import type { Task } from '@/store/tasks'

export default function TasksPage() {
  const [showTaskForm, setShowTaskForm] = React.useState(false)
  const [showCategories, setShowCategories] = React.useState(false)
  const [showStats, setShowStats] = React.useState(false)
  const [editingTask, setEditingTask] = React.useState<Task | undefined>(undefined)

  const handleCreateTask = () => {
    setEditingTask(undefined)
    setShowTaskForm(true)
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setShowTaskForm(true)
  }

  const handleTaskFormSuccess = () => {
    setShowTaskForm(false)
    setEditingTask(undefined)
  }

  const handleTaskFormCancel = () => {
    setShowTaskForm(false)
    setEditingTask(undefined)
  }

  return (
    <AuthGuard fallback={<AuthPage />}>
      <div className="bg-background min-h-screen">
        <header className="border-b">
          <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold">Cleero - Tasks</h1>
              <span className="text-muted-foreground text-sm">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Navigation />
              <UserProfile />
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
            {/* Main Content */}
            <div className="lg:col-span-3">
              <div className="space-y-6">
                {/* Action Bar */}
                <div className="flex flex-wrap gap-2">
                  <Button onClick={handleCreateTask}>
                    <Plus className="mr-2 h-4 w-4" />
                    New Task
                  </Button>
                  <Button variant="outline" onClick={() => setShowCategories(!showCategories)}>
                    <Tags className="mr-2 h-4 w-4" />
                    Categories
                  </Button>
                  <Button variant="outline" onClick={() => setShowStats(!showStats)}>
                    <BarChart3 className="mr-2 h-4 w-4" />
                    Statistics
                  </Button>
                </div>

                {/* Task Form */}
                {showTaskForm && (
                  <div className="rounded-lg border p-6">
                    <TaskForm
                      task={editingTask}
                      onSave={handleTaskFormSuccess}
                      onCancel={handleTaskFormCancel}
                      onClose={handleTaskFormCancel}
                    />
                  </div>
                )}

                {/* Task List */}
                <TaskList onCreateTask={handleCreateTask} onEditTask={handleEditTask} />
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Categories */}
              {showCategories && (
                <div className="rounded-lg border p-4">
                  <TaskCategories />
                </div>
              )}

              {/* Statistics */}
              {showStats && (
                <div className="rounded-lg border p-4">
                  <TaskStats />
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  )
}
