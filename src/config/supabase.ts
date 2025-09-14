import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// These will need to be replaced with your actual Supabase project credentials
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

// Create Supabase client with React Native AsyncStorage
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database type definitions based on our schema
export interface School {
  id: string;
  name: string;
  logo_url?: string;
  primary_color?: string;
  secondary_color?: string;
  contact_email?: string;
  contact_phone?: string;
  website?: string;
  created_at: string;
  updated_at: string;
}

export interface Campus {
  id: string;
  school_id: string;
  name: string;
  address?: string;
  city?: string;
  postal_code?: string;
  phone?: string;
  email?: string;
  is_main: boolean;
  created_at: string;
  updated_at: string;
}

export interface Person {
  id: string;
  document_type?: 'dni' | 'passport' | 'other';
  document_number?: string;
  first_name: string;
  last_name: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  blood_type?: string;
  medical_notes?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  photo_url?: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  person_id?: string;
  email: string;
  phone?: string;
  notification_preferences?: {
    push: boolean;
    email: boolean;
    sms: boolean;
  };
  language: string;
  timezone: string;
  is_active: boolean;
  last_login_at?: string;
  email_verified_at?: string;
  created_at: string;
  updated_at: string;
  person?: Person;
}

export interface Student {
  id: string;
  person_id: string;
  campus_id: string;
  student_code?: string;
  enrollment_date?: string;
  grade_level?: string;
  section?: string;
  academic_year?: number;
  status: 'active' | 'inactive' | 'graduated' | 'transferred';
  notes?: string;
  created_at: string;
  updated_at: string;
  person?: Person;
  campus?: Campus;
}

export interface News {
  id: string;
  campus_id: string;
  title: string;
  content: string;
  summary?: string;
  author_id: string;
  category?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  image_url?: string;
  attachment_urls?: string[];
  target_audience: 'all' | 'parents' | 'teachers' | 'students';
  is_published: boolean;
  published_at?: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
  author?: User;
  is_read?: boolean;
}

export interface Event {
  id: string;
  campus_id: string;
  title: string;
  description?: string;
  location_id?: string;
  location_text?: string;
  start_datetime: string;
  end_datetime?: string;
  category?: string;
  image_url?: string;
  organizer_id: string;
  max_attendees?: number;
  registration_required: boolean;
  registration_deadline?: string;
  allow_guests: boolean;
  price: number;
  requirements?: string;
  is_cancelled: boolean;
  created_at: string;
  updated_at: string;
  organizer?: User;
  registration_status?: 'registered' | 'waitlisted' | 'cancelled' | null;
  attendees_count?: number;
}

export interface Message {
  id: string;
  sender_id: string;
  subject?: string;
  content: string;
  priority: 'low' | 'normal' | 'high';
  type: 'announcement' | 'inquiry' | 'response' | 'notification';
  allow_replies: boolean;
  parent_message_id?: string;
  attachment_urls?: string[];
  sent_at: string;
  created_at: string;
  sender?: User;
  is_read?: boolean;
  replies?: Message[];
}

export interface ExitPermission {
  id: string;
  student_id: string;
  requested_by: string;
  authorized_person_name: string;
  authorized_person_document?: string;
  authorized_person_phone?: string;
  relationship?: string;
  exit_date: string;
  exit_time?: string;
  return_time?: string;
  reason?: string;
  transportation_method?: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  approved_by?: string;
  approved_at?: string;
  rejection_reason?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  student?: Student;
  requester?: User;
  approver?: User;
}

export interface Report {
  id: string;
  student_id?: string;
  class_id?: string;
  type: 'grade_report' | 'behavior_report' | 'attendance_report' | 'general_report';
  title: string;
  period?: string;
  content?: any;
  file_url?: string;
  generated_by: string;
  is_final: boolean;
  created_at: string;
  student?: Student;
  generator?: User;
}

export interface FamilyRelationship {
  id: string;
  student_id: string;
  user_id: string;
  relationship_type: 'father' | 'mother' | 'guardian' | 'tutor' | 'other';
  is_primary_contact: boolean;
  can_pickup: boolean;
  can_view_grades: boolean;
  can_authorize_exits: boolean;
  notes?: string;
  created_at: string;
  student?: Student;
  user?: User;
}

export interface UnreadCounts {
  news: number;
  events: number;
  messages: number;
  total: number;
}