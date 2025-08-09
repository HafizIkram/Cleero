import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Type definitions for our database tables
export interface Profile {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  user_id: string
  title: string
  description?: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  due_date?: string
  created_at: string
  updated_at: string
}

export interface TimeBlock {
  id: string
  user_id: string
  title: string
  description?: string
  start_time: string
  end_time: string
  date: string
  color?: string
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
