import { create } from 'zustand'
import { supabase } from '@/lib/supabase'

export interface TimeBlock {
  id: string
  user_id: string
  title: string
  description?: string
  start_time: string
  end_time: string
  date: string
  color: string
  created_at: string
  updated_at: string
}

export interface DailyPlan {
  id: string
  user_id: string
  date: string
  goals?: string
  notes?: string
  mood_rating?: number
  energy_rating?: number
  created_at: string
  updated_at: string
}

interface CalendarStore {
  timeBlocks: TimeBlock[]
  dailyPlans: DailyPlan[]
  loading: boolean
  error: string | null
  selectedDate: Date
  viewMode: 'month' | 'week' | 'day'

  // Date navigation
  setSelectedDate: (date: Date) => void
  setViewMode: (mode: 'month' | 'week' | 'day') => void
  goToToday: () => void
  goToPrevious: () => void
  goToNext: () => void

  // Time block operations
  fetchTimeBlocks: (startDate?: string, endDate?: string) => Promise<void>
  createTimeBlock: (
    timeBlock: Omit<TimeBlock, 'id' | 'created_at' | 'updated_at' | 'user_id'>
  ) => Promise<void>
  updateTimeBlock: (id: string, updates: Partial<TimeBlock>) => Promise<void>
  deleteTimeBlock: (id: string) => Promise<void>

  // Daily plan operations
  fetchDailyPlans: (startDate?: string, endDate?: string) => Promise<void>
  createDailyPlan: (
    plan: Omit<DailyPlan, 'id' | 'created_at' | 'updated_at' | 'user_id'>
  ) => Promise<void>
  updateDailyPlan: (id: string, updates: Partial<DailyPlan>) => Promise<void>
  deleteDailyPlan: (id: string) => Promise<void>
  getDailyPlan: (date: string) => DailyPlan | undefined

  // Helper functions
  getTimeBlocksForDate: (date: string) => TimeBlock[]
  getTimeBlocksForDateRange: (startDate: string, endDate: string) => TimeBlock[]
  hasConflict: (newBlock: Partial<TimeBlock>) => boolean
}

export const useCalendarStore = create<CalendarStore>((set, get) => ({
  timeBlocks: [],
  dailyPlans: [],
  loading: false,
  error: null,
  selectedDate: new Date(),
  viewMode: 'month',

  // Date navigation
  setSelectedDate: (date: Date) => set({ selectedDate: date }),

  setViewMode: (mode: 'month' | 'week' | 'day') => set({ viewMode: mode }),

  goToToday: () => set({ selectedDate: new Date() }),

  goToPrevious: () => {
    const { selectedDate, viewMode } = get()
    const newDate = new Date(selectedDate)

    switch (viewMode) {
      case 'day':
        newDate.setDate(newDate.getDate() - 1)
        break
      case 'week':
        newDate.setDate(newDate.getDate() - 7)
        break
      case 'month':
        newDate.setMonth(newDate.getMonth() - 1)
        break
    }

    set({ selectedDate: newDate })
  },

  goToNext: () => {
    const { selectedDate, viewMode } = get()
    const newDate = new Date(selectedDate)

    switch (viewMode) {
      case 'day':
        newDate.setDate(newDate.getDate() + 1)
        break
      case 'week':
        newDate.setDate(newDate.getDate() + 7)
        break
      case 'month':
        newDate.setMonth(newDate.getMonth() + 1)
        break
    }

    set({ selectedDate: newDate })
  },

  // Time block operations
  fetchTimeBlocks: async (startDate, endDate) => {
    set({ loading: true, error: null })
    try {
      let query = supabase.from('time_blocks').select('*').order('start_time', { ascending: true })

      if (startDate && endDate) {
        query = query.gte('date', startDate).lte('date', endDate)
      }

      const { data, error } = await query

      if (error) throw error
      set({ timeBlocks: data || [] })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch time blocks' })
    } finally {
      set({ loading: false })
    }
  },

  createTimeBlock: async timeBlockData => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase
        .from('time_blocks')
        .insert([timeBlockData])
        .select()
        .single()

      if (error) throw error

      const currentTimeBlocks = get().timeBlocks
      set({
        timeBlocks: [...currentTimeBlocks, data].sort(
          (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
        ),
      })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to create time block' })
    } finally {
      set({ loading: false })
    }
  },

  updateTimeBlock: async (id, updates) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase
        .from('time_blocks')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      const currentTimeBlocks = get().timeBlocks
      set({
        timeBlocks: currentTimeBlocks
          .map(block => (block.id === id ? { ...block, ...data } : block))
          .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()),
      })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update time block' })
    } finally {
      set({ loading: false })
    }
  },

  deleteTimeBlock: async id => {
    set({ loading: true, error: null })
    try {
      const { error } = await supabase.from('time_blocks').delete().eq('id', id)

      if (error) throw error

      const currentTimeBlocks = get().timeBlocks
      set({ timeBlocks: currentTimeBlocks.filter(block => block.id !== id) })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to delete time block' })
    } finally {
      set({ loading: false })
    }
  },

  // Daily plan operations
  fetchDailyPlans: async (startDate, endDate) => {
    set({ loading: true, error: null })
    try {
      let query = supabase.from('daily_plans').select('*').order('date', { ascending: true })

      if (startDate && endDate) {
        query = query.gte('date', startDate).lte('date', endDate)
      }

      const { data, error } = await query

      if (error) throw error
      set({ dailyPlans: data || [] })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch daily plans' })
    } finally {
      set({ loading: false })
    }
  },

  createDailyPlan: async planData => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase
        .from('daily_plans')
        .insert([planData])
        .select()
        .single()

      if (error) throw error

      const currentPlans = get().dailyPlans
      set({ dailyPlans: [...currentPlans, data] })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to create daily plan' })
    } finally {
      set({ loading: false })
    }
  },

  updateDailyPlan: async (id, updates) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase
        .from('daily_plans')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      const currentPlans = get().dailyPlans
      set({
        dailyPlans: currentPlans.map(plan => (plan.id === id ? { ...plan, ...data } : plan)),
      })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update daily plan' })
    } finally {
      set({ loading: false })
    }
  },

  deleteDailyPlan: async id => {
    set({ loading: true, error: null })
    try {
      const { error } = await supabase.from('daily_plans').delete().eq('id', id)

      if (error) throw error

      const currentPlans = get().dailyPlans
      set({ dailyPlans: currentPlans.filter(plan => plan.id !== id) })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to delete daily plan' })
    } finally {
      set({ loading: false })
    }
  },

  getDailyPlan: (date: string) => {
    return get().dailyPlans.find(plan => plan.date === date)
  },

  // Helper functions
  getTimeBlocksForDate: (date: string) => {
    return get().timeBlocks.filter(block => block.date === date)
  },

  getTimeBlocksForDateRange: (startDate: string, endDate: string) => {
    return get().timeBlocks.filter(block => block.date >= startDate && block.date <= endDate)
  },

  hasConflict: (newBlock: Partial<TimeBlock>) => {
    if (!newBlock.date || !newBlock.start_time || !newBlock.end_time) {
      return false
    }

    const existingBlocks = get().getTimeBlocksForDate(newBlock.date)
    const newStart = new Date(`${newBlock.date}T${newBlock.start_time}`)
    const newEnd = new Date(`${newBlock.date}T${newBlock.end_time}`)

    return existingBlocks.some(block => {
      if (newBlock.id && block.id === newBlock.id) {
        return false // Don't check conflict with itself when updating
      }

      const blockStart = new Date(block.start_time)
      const blockEnd = new Date(block.end_time)

      // Check for overlap
      return newStart < blockEnd && newEnd > blockStart
    })
  },
}))
