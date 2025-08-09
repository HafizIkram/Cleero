import { create } from 'zustand'
import { AuthService } from '@/lib/auth'
import { DatabaseService } from '@/lib/database'
import type { User } from '@supabase/supabase-js'
import type { Task, TimeBlock, DailyPlan, Profile } from '@/lib/supabase'

interface AuthState {
  user: User | null
  profile: Profile | null
  loading: boolean
  initialized: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, fullName?: string) => Promise<void>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<Profile>) => Promise<void>
  initialize: () => Promise<void>
}

interface TaskState {
  tasks: Task[]
  loading: boolean
  getTasks: () => Promise<void>
  createTask: (task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (taskId: string) => Promise<void>
  toggleTask: (taskId: string) => Promise<void>
}

interface TimeBlockState {
  timeBlocks: TimeBlock[]
  selectedDate: string
  loading: boolean
  getTimeBlocks: (date: string) => Promise<void>
  createTimeBlock: (timeBlock: Omit<TimeBlock, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
  updateTimeBlock: (blockId: string, updates: Partial<TimeBlock>) => Promise<void>
  deleteTimeBlock: (blockId: string) => Promise<void>
  setSelectedDate: (date: string) => void
}

interface DailyPlanState {
  dailyPlan: DailyPlan | null
  selectedDate: string
  loading: boolean
  getDailyPlan: (date: string) => Promise<void>
  updateDailyPlan: (plan: Omit<DailyPlan, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
  setSelectedDate: (date: string) => void
}

// Auth Store
export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  loading: false,
  initialized: false,

  initialize: async () => {
    try {
      set({ loading: true })
      const user = await AuthService.getCurrentUser()

      if (user) {
        const profile = await DatabaseService.getProfile(user.id)
        set({ user, profile })
      }

      // Set up auth state listener
      AuthService.onAuthStateChange(async user => {
        if (user) {
          const profile = await DatabaseService.getProfile(user.id)
          set({ user, profile })
        } else {
          set({ user: null, profile: null })
        }
      })

      set({ initialized: true })
    } catch (error) {
      console.error('Auth initialization error:', error)
    } finally {
      set({ loading: false })
    }
  },

  signIn: async (email, password) => {
    try {
      set({ loading: true })
      await AuthService.signIn(email, password)
    } catch (error) {
      console.error('Sign in error:', error)
      throw error
    } finally {
      set({ loading: false })
    }
  },

  signUp: async (email, password, fullName) => {
    try {
      set({ loading: true })
      await AuthService.signUp(email, password, fullName)
    } catch (error) {
      console.error('Sign up error:', error)
      throw error
    } finally {
      set({ loading: false })
    }
  },

  signOut: async () => {
    try {
      set({ loading: true })
      await AuthService.signOut()
    } catch (error) {
      console.error('Sign out error:', error)
      throw error
    } finally {
      set({ loading: false })
    }
  },

  updateProfile: async updates => {
    try {
      const { user } = get()
      if (!user) throw new Error('No user logged in')

      const updatedProfile = await DatabaseService.updateProfile(user.id, updates)
      set({ profile: updatedProfile })
    } catch (error) {
      console.error('Update profile error:', error)
      throw error
    }
  },
}))

// Task Store
export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  loading: false,

  getTasks: async () => {
    try {
      const { user } = useAuthStore.getState()
      if (!user) return

      set({ loading: true })
      const tasks = await DatabaseService.getTasks(user.id)
      set({ tasks })
    } catch (error) {
      console.error('Get tasks error:', error)
    } finally {
      set({ loading: false })
    }
  },

  createTask: async task => {
    try {
      const { user } = useAuthStore.getState()
      if (!user) throw new Error('No user logged in')

      const newTask = await DatabaseService.createTask({
        ...task,
        user_id: user.id,
      })

      set(state => ({ tasks: [newTask, ...state.tasks] }))
    } catch (error) {
      console.error('Create task error:', error)
      throw error
    }
  },

  updateTask: async (taskId, updates) => {
    try {
      const updatedTask = await DatabaseService.updateTask(taskId, updates)

      set(state => ({
        tasks: state.tasks.map(task => (task.id === taskId ? updatedTask : task)),
      }))
    } catch (error) {
      console.error('Update task error:', error)
      throw error
    }
  },

  deleteTask: async taskId => {
    try {
      await DatabaseService.deleteTask(taskId)

      set(state => ({
        tasks: state.tasks.filter(task => task.id !== taskId),
      }))
    } catch (error) {
      console.error('Delete task error:', error)
      throw error
    }
  },

  toggleTask: async taskId => {
    try {
      const { tasks } = get()
      const task = tasks.find(t => t.id === taskId)
      if (!task) return

      await get().updateTask(taskId, { completed: !task.completed })
    } catch (error) {
      console.error('Toggle task error:', error)
      throw error
    }
  },
}))

// Time Block Store
export const useTimeBlockStore = create<TimeBlockState>((set, get) => ({
  timeBlocks: [],
  selectedDate: new Date().toISOString().split('T')[0],
  loading: false,

  getTimeBlocks: async date => {
    try {
      const { user } = useAuthStore.getState()
      if (!user) return

      set({ loading: true })
      const timeBlocks = await DatabaseService.getTimeBlocks(user.id, date)
      set({ timeBlocks, selectedDate: date })
    } catch (error) {
      console.error('Get time blocks error:', error)
    } finally {
      set({ loading: false })
    }
  },

  createTimeBlock: async timeBlock => {
    try {
      const { user } = useAuthStore.getState()
      if (!user) throw new Error('No user logged in')

      const newTimeBlock = await DatabaseService.createTimeBlock({
        ...timeBlock,
        user_id: user.id,
      })

      set(state => ({ timeBlocks: [...state.timeBlocks, newTimeBlock] }))
    } catch (error) {
      console.error('Create time block error:', error)
      throw error
    }
  },

  updateTimeBlock: async (blockId, updates) => {
    try {
      const updatedBlock = await DatabaseService.updateTimeBlock(blockId, updates)

      set(state => ({
        timeBlocks: state.timeBlocks.map(block => (block.id === blockId ? updatedBlock : block)),
      }))
    } catch (error) {
      console.error('Update time block error:', error)
      throw error
    }
  },

  deleteTimeBlock: async blockId => {
    try {
      await DatabaseService.deleteTimeBlock(blockId)

      set(state => ({
        timeBlocks: state.timeBlocks.filter(block => block.id !== blockId),
      }))
    } catch (error) {
      console.error('Delete time block error:', error)
      throw error
    }
  },

  setSelectedDate: date => {
    set({ selectedDate: date })
    get().getTimeBlocks(date)
  },
}))

// Daily Plan Store
export const useDailyPlanStore = create<DailyPlanState>((set, get) => ({
  dailyPlan: null,
  selectedDate: new Date().toISOString().split('T')[0],
  loading: false,

  getDailyPlan: async date => {
    try {
      const { user } = useAuthStore.getState()
      if (!user) return

      set({ loading: true })
      const dailyPlan = await DatabaseService.getDailyPlan(user.id, date)
      set({ dailyPlan, selectedDate: date })
    } catch (error) {
      console.error('Get daily plan error:', error)
    } finally {
      set({ loading: false })
    }
  },

  updateDailyPlan: async plan => {
    try {
      const { user } = useAuthStore.getState()
      if (!user) throw new Error('No user logged in')

      const updatedPlan = await DatabaseService.createOrUpdateDailyPlan({
        ...plan,
        user_id: user.id,
      })

      set({ dailyPlan: updatedPlan })
    } catch (error) {
      console.error('Update daily plan error:', error)
      throw error
    }
  },

  setSelectedDate: date => {
    set({ selectedDate: date })
    get().getDailyPlan(date)
  },
}))
