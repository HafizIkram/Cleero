import { supabase } from './supabase'
import type { Task, TimeBlock, DailyPlan, Profile } from './supabase'

export class DatabaseService {
  // Profile operations
  static async getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()

    if (error && error.code !== 'PGRST116') throw error
    return data
  }

  static async updateProfile(userId: string, updates: Partial<Profile>) {
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Task operations
  static async getTasks(userId: string): Promise<Task[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  }

  static async createTask(task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase.from('tasks').insert(task).select().single()

    if (error) throw error
    return data
  }

  static async updateTask(taskId: string, updates: Partial<Task>) {
    const { data, error } = await supabase
      .from('tasks')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', taskId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async deleteTask(taskId: string) {
    const { error } = await supabase.from('tasks').delete().eq('id', taskId)
    if (error) throw error
  }

  // Time block operations
  static async getTimeBlocks(userId: string, date: string): Promise<TimeBlock[]> {
    const { data, error } = await supabase
      .from('time_blocks')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date)
      .order('start_time', { ascending: true })

    if (error) throw error
    return data || []
  }

  static async createTimeBlock(timeBlock: Omit<TimeBlock, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase.from('time_blocks').insert(timeBlock).select().single()

    if (error) throw error
    return data
  }

  static async updateTimeBlock(blockId: string, updates: Partial<TimeBlock>) {
    const { data, error } = await supabase
      .from('time_blocks')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', blockId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async deleteTimeBlock(blockId: string) {
    const { error } = await supabase.from('time_blocks').delete().eq('id', blockId)
    if (error) throw error
  }

  // Daily plan operations
  static async getDailyPlan(userId: string, date: string): Promise<DailyPlan | null> {
    const { data, error } = await supabase
      .from('daily_plans')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date)
      .single()

    if (error && error.code !== 'PGRST116') throw error
    return data
  }

  static async createOrUpdateDailyPlan(plan: Omit<DailyPlan, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('daily_plans')
      .upsert({ ...plan, updated_at: new Date().toISOString() })
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async deleteDailyPlan(planId: string) {
    const { error } = await supabase.from('daily_plans').delete().eq('id', planId)
    if (error) throw error
  }
}
