import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://pglrajqkpagvmxxdvzoa.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key-here'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database Types
export interface UserProfile {
  id: string
  email: string
  full_name: string
  phone_number: string
  country_code: string
  profile_image_url?: string | null
  created_at: string
  updated_at: string
}

export interface Plan {
  id: number
  name: string
  price_monthly: number
  price_yearly: number
  video_limit_monthly: number
  features: Record<string, any>
  is_active: boolean
}

export interface UserPlan {
  id: number
  user_id: string
  plan_id: number
  start_date: string
  end_date: string | null
  is_active: boolean
  created_at: string
}

export interface Video {
  id: string
  user_id: string
  topic: string
  duration: number
  detail_level: string
  video_url: string
  is_favorite: boolean
  created_at: string
  updated_at: string
}

export interface VideoGenerationStats {
  id: number
  user_id: string
  month_year: string
  videos_generated: number
  last_generated: string
  created_at: string
  updated_at: string
}