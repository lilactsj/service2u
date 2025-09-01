import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please set up your Supabase project.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
});

// Database types
export interface Profile {
  id: string;
  email: string;
  name: string;
  role: 'client' | 'provider' | 'admin';
  verified: boolean;
  token_balance: number;
  phone?: string;
  location?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface ServiceProvider {
  id: string;
  user_id: string;
  business_name?: string;
  service_category: string;
  description?: string;
  hourly_rate?: number;
  availability_status: 'available' | 'busy' | 'offline';
  response_time: string;
  completed_jobs: number;
  average_rating: number;
  total_reviews: number;
  professional: boolean;
  incorporated: boolean;
  insured: boolean;
  certified: boolean;
  background_check: boolean;
  address_verified: boolean;
  certifications: string[];
  service_area?: string;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  client_id: string;
  provider_id: string;
  service_title: string;
  service_description?: string;
  booking_date: string;
  booking_time: string;
  duration_hours: number;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  payment_method: 'card' | 'crypto' | 'tokens';
  payment_status: 'pending' | 'paid' | 'refunded';
  location?: string;
  special_instructions?: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  chat_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  message_type: 'text' | 'image' | 'file';
  read: boolean;
  created_at: string;
}

export interface TokenTransaction {
  id: string;
  user_id: string;
  transaction_type: 'earned' | 'spent' | 'referral' | 'social_share' | 'bonus';
  amount: number;
  description: string;
  reference_id?: string;
  status: 'pending' | 'completed' | 'failed';
  created_at: string;
}

export interface ProviderTerms {
  id: string;
  provider_id: string;
  cancellation_policy: string;
  payment_terms: string;
  service_guarantee: string;
  liability_limits: string;
  custom_terms: any[];
  version: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceRequest {
  id: string;
  title: string;
  category: string;
  subcategory?: string;
  description: string;
  budget: string;
  timeline: string;
  location: string;
  posted_by: string;
  posted_by_id: string;
  responses: number;
  status: 'active' | 'in-progress' | 'completed' | 'cancelled';
  urgency: 'low' | 'medium' | 'high';
  contact_method: 'platform' | 'phone' | 'email';
  phone?: string;
  email?: string;
  requirements?: string;
  created_at: string;
  updated_at: string;
}

export interface QuoteResponse {
  id: string;
  request_id: string;
  provider_id: string;
  provider_name: string;
  amount: number;
  message: string;
  timeline: string;
  availability: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
}