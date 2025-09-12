import { createClient } from '@supabase/supabase-js'
import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export function createSupabaseClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}

// Database types based on our schema
export interface User {
  id: string
  email: string
  full_name: string
  role: 'student' | 'admin' | 'landlord'
  university_verified: boolean
  student_id?: string
  date_of_birth?: string
  age?: number
  gender?: string
  pronouns?: string
  nationality?: string
  languages?: string[]
  faculty?: string
  major?: string
  year?: number
  profile_photo?: string
  selfie_for_verification?: string
  bio?: string
  preferences?: UserPreferences
  lifestyle_tags?: string[]
  verification_badges?: string[]
  verification_status: 'pending' | 'approved' | 'rejected'
  created_at: string
  updated_at: string
}

export interface UserPreferences {
  budget_min?: number
  budget_max?: number
  desired_move_in_date?: string
  lease_length?: number
  smoking?: boolean
  drinking?: string
  pets_allowed?: string
  cleanliness?: number
  sleep_schedule?: string
  study_schedule?: string
  guest_policy?: string
  parking_needed?: boolean
  number_of_roommates_desired?: number
  furnished?: boolean
  accessibility_needs?: string[]
}

export interface Listing {
  id: string
  owner_id: string
  title: string
  description?: string
  address?: string
  geolocation?: { type: string; coordinates: [number, number] }
  price: number
  currency: string
  available_from?: string
  lease_length?: number
  utilities_included: boolean
  images?: string[]
  amenities?: string[]
  rules?: string[]
  shared_room: boolean
  total_bedrooms?: number
  total_bathrooms?: number
  verification_status: 'pending' | 'approved' | 'rejected'
  listing_status: 'active' | 'inactive' | 'rented'
  created_at: string
  updated_at: string
}

export interface Match {
  id: string
  user_a_id: string
  user_b_id: string
  compatibility_score?: number
  shared_preferences?: Record<string, unknown>
  status: 'pending' | 'connected' | 'blocked'
  last_interaction_at: string
  created_at: string
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  body: string
  attachments?: string[]
  read_at?: string
  created_at: string
}

export interface Review {
  id: string
  reviewer_id: string
  reviewee_id: string
  rating: number
  tags?: string[]
  comment?: string
  created_at: string
}
