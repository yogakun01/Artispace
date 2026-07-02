import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// CATATAN: supabaseAdmin TIDAK ada di sini.
// Import dari lib/supabase-admin.ts HANYA di dalam API routes (server-side).

export type UserRole = 'client' | 'designer'

export interface Profile {
  id: string
  email: string
  full_name: string
  role: UserRole
  avatar_url?: string
  created_at: string
}

export interface Designer {
  id: string
  user_id: string
  bio: string
  skills: string[]
  hourly_rate?: number
  rating?: number
  total_reviews?: number
  availability: boolean
  profile?: Profile
}

export interface Brief {
  id: string
  client_id: string
  title: string
  description: string
  budget?: number
  timeline?: string
  style_preference?: string
  status: 'open' | 'matched' | 'in_progress' | 'completed'
  created_at: string
}

export interface Project {
  id: string
  brief_id: string
  client_id: string
  designer_id: string
  status: 'active' | 'review' | 'completed' | 'cancelled'
  created_at: string
}

export interface Message {
  id: string
  sender_id: string
  receiver_id: string
  project_id?: string
  content: string
  created_at: string
  sender?: Profile
}

export interface Portfolio {
  id: string
  designer_id: string
  title: string
  description: string
  image_url: string
  category: string
  created_at: string
}
