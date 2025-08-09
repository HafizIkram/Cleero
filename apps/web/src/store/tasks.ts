import { create } from 'zustand'
import { supabase } from '@/lib/supabase'

export interface Task {
  id: string
  title: string
  description?: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  due_date?: string
  category_id?: string
  created_at: string
  updated_at: string
  user_id: string
}

export interface TaskCategory {
  id: string
  name: string
  color: string
  user_id: string
  created_at: string
}

interface TaskStore {
  tasks: Task[]
  categories: TaskCategory[]
  loading: boolean
  error: string | null

  // Task operations
  fetchTasks: () => Promise<void>
  createTask: (task: Omit<Task, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => Promise<void>
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  toggleTask: (id: string) => Promise<void>

  // Category operations
  fetchCategories: () => Promise<void>
  createCategory: (category: Omit<TaskCategory, 'id' | 'created_at' | 'user_id'>) => Promise<void>
  updateCategory: (id: string, updates: Partial<TaskCategory>) => Promise<void>
  deleteCategory: (id: string) => Promise<void>

  // Filters and search
  filteredTasks: (filters: {
    completed?: boolean
    priority?: Task['priority']
    category?: string
    search?: string
    dueDate?: 'overdue' | 'today' | 'upcoming'
  }) => Task[]
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  categories: [],
  loading: false,
  error: null,

  fetchTasks: async () => {
    set({ loading: true, error: null })
    try {
      // Get the current user
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('User not authenticated')
      }

      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      set({ tasks: data || [] })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch tasks' })
    } finally {
      set({ loading: false })
    }
  },

  createTask: async taskData => {
    set({ loading: true, error: null })
    try {
      // Get the current user
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('User not authenticated')
      }

      // Include user_id in the task data
      const taskWithUserId = {
        ...taskData,
        user_id: user.id,
      }

      const { data, error } = await supabase
        .from('tasks')
        .insert([taskWithUserId])
        .select()
        .single()

      if (error) throw error

      const currentTasks = get().tasks
      set({ tasks: [data, ...currentTasks] })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to create task' })
    } finally {
      set({ loading: false })
    }
  },

  updateTask: async (id, updates) => {
    set({ loading: true, error: null })
    try {
      // Get the current user
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('User not authenticated')
      }

      const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single()

      if (error) throw error

      const currentTasks = get().tasks
      set({
        tasks: currentTasks.map(task => (task.id === id ? { ...task, ...data } : task)),
      })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update task' })
    } finally {
      set({ loading: false })
    }
  },

  deleteTask: async id => {
    set({ loading: true, error: null })
    try {
      // Get the current user
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('User not authenticated')
      }

      const { error } = await supabase.from('tasks').delete().eq('id', id).eq('user_id', user.id)

      if (error) throw error

      const currentTasks = get().tasks
      set({ tasks: currentTasks.filter(task => task.id !== id) })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to delete task' })
    } finally {
      set({ loading: false })
    }
  },

  toggleTask: async id => {
    const task = get().tasks.find(t => t.id === id)
    if (!task) return

    await get().updateTask(id, { completed: !task.completed })
  },

  fetchCategories: async () => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase.from('task_categories').select('*').order('name')

      if (error) throw error
      set({ categories: data || [] })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch categories' })
    } finally {
      set({ loading: false })
    }
  },

  createCategory: async categoryData => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase
        .from('task_categories')
        .insert([categoryData])
        .select()
        .single()

      if (error) throw error

      const currentCategories = get().categories
      set({ categories: [...currentCategories, data] })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to create category' })
    } finally {
      set({ loading: false })
    }
  },

  updateCategory: async (id, updates) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase
        .from('task_categories')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      const currentCategories = get().categories
      set({
        categories: currentCategories.map(category =>
          category.id === id ? { ...category, ...data } : category
        ),
      })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update category' })
    } finally {
      set({ loading: false })
    }
  },

  deleteCategory: async id => {
    set({ loading: true, error: null })
    try {
      const { error } = await supabase.from('task_categories').delete().eq('id', id)

      if (error) throw error

      const currentCategories = get().categories
      set({ categories: currentCategories.filter(category => category.id !== id) })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to delete category' })
    } finally {
      set({ loading: false })
    }
  },

  filteredTasks: filters => {
    const tasks = get().tasks

    return tasks.filter(task => {
      // Filter by completion status
      if (filters.completed !== undefined && task.completed !== filters.completed) {
        return false
      }

      // Filter by priority
      if (filters.priority && task.priority !== filters.priority) {
        return false
      }

      // Filter by category
      if (filters.category && task.category_id !== filters.category) {
        return false
      }

      // Filter by search term
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase()
        const matchesTitle = task.title.toLowerCase().includes(searchTerm)
        const matchesDescription = task.description?.toLowerCase().includes(searchTerm)
        if (!matchesTitle && !matchesDescription) {
          return false
        }
      }

      // Filter by due date
      if (filters.dueDate && task.due_date) {
        const today = new Date()
        const dueDate = new Date(task.due_date)
        const todayStr = today.toISOString().split('T')[0]
        const dueDateStr = dueDate.toISOString().split('T')[0]

        switch (filters.dueDate) {
          case 'overdue':
            if (dueDate >= today) return false
            break
          case 'today':
            if (dueDateStr !== todayStr) return false
            break
          case 'upcoming':
            if (dueDate <= today) return false
            break
        }
      }

      return true
    })
  },
}))
