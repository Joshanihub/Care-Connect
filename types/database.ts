// Generated database types for CareConnect
// Auto-generated on 2026-05-07T15:33:52.842Z

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          name: string
          slug: string
          logo_url: string | null
          type: 'clinic' | 'hospital' | 'individual' | 'pharmacy' | 'lab'
          subscription_plan: 'free' | 'starter' | 'professional' | 'enterprise'
          subscription_status: 'active' | 'inactive' | 'cancelled' | 'past_due'
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          settings: Json
          metadata: Json
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          logo_url?: string | null
          type: 'clinic' | 'hospital' | 'individual' | 'pharmacy' | 'lab'
          subscription_plan?: 'free' | 'starter' | 'professional' | 'enterprise'
          subscription_status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          settings?: Json
          metadata?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          logo_url?: string | null
          type?: 'clinic' | 'hospital' | 'individual' | 'pharmacy' | 'lab'
          subscription_plan?: 'free' | 'starter' | 'professional' | 'enterprise'
          subscription_status?: 'active' | 'inactive' | 'cancelled' | 'past_due'
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          settings?: Json
          metadata?: Json
          is_active?: boolean
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          organization_id: string | null
          role: 'patient' | 'doctor' | 'nurse' | 'admin' | 'superadmin' | 'pharmacist' | 'lab_technician'
          first_name: string
          last_name: string
          avatar_url: string | null
          phone: string | null
          date_of_birth: string | null
          gender: string | null
          blood_type: string | null
          nationality: string | null
          id_number: string | null
          emergency_contact: Json
          address: Json
          preferences: Json
          onboarding_completed: boolean
          is_verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          organization_id?: string | null
          role: 'patient' | 'doctor' | 'nurse' | 'admin' | 'superadmin' | 'pharmacist' | 'lab_technician'
          first_name: string
          last_name: string
          avatar_url?: string | null
          phone?: string | null
          date_of_birth?: string | null
          gender?: string | null
          blood_type?: string | null
          nationality?: string | null
          id_number?: string | null
          emergency_contact?: Json
          address?: Json
          preferences?: Json
          onboarding_completed?: boolean
          is_verified?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          organization_id?: string | null
          role?: 'patient' | 'doctor' | 'nurse' | 'admin' | 'superadmin' | 'pharmacist' | 'lab_technician'
          first_name?: string
          last_name?: string
          avatar_url?: string | null
          phone?: string | null
          date_of_birth?: string | null
          gender?: string | null
          blood_type?: string | null
          nationality?: string | null
          id_number?: string | null
          emergency_contact?: Json
          address?: Json
          preferences?: Json
          onboarding_completed?: boolean
          is_verified?: boolean
          updated_at?: string
        }
      }
      doctors: {
        Row: {
          id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          updated_at?: string
        }
      }
      patients: {
        Row: {
          id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          updated_at?: string
        }
      }
      appointments: {
        Row: {
          id: string
          patient_id: string
          doctor_id: string | null
          organization_id: string | null
          appointment_type: 'in-person' | 'telemedicine' | 'home-visit'
          status: 'pending' | 'confirmed' | 'checked_in' | 'in_progress' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled'
          scheduled_at: string
          duration_minutes: number
          reason_for_visit: string | null
          symptoms: string[]
          ai_triage_result: Json
          priority: 'low' | 'normal' | 'urgent' | 'emergency'
          queue_number: number | null
          waiting_room_token: string | null
          video_room_url: string | null
          consultation_notes: string | null
          follow_up_required: boolean
          follow_up_date: string | null
          payment_status: string
          payment_amount: number | null
          insurance_claim_id: string | null
          cancellation_reason: string | null
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          doctor_id?: string | null
          organization_id?: string | null
          appointment_type: 'in-person' | 'telemedicine' | 'home-visit'
          status?: 'pending' | 'confirmed' | 'checked_in' | 'in_progress' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled'
          scheduled_at: string
          duration_minutes?: number
          reason_for_visit?: string | null
          symptoms?: string[]
          ai_triage_result?: Json
          priority?: 'low' | 'normal' | 'urgent' | 'emergency'
          queue_number?: number | null
          waiting_room_token?: string | null
          video_room_url?: string | null
          consultation_notes?: string | null
          follow_up_required?: boolean
          follow_up_date?: string | null
          payment_status?: string
          payment_amount?: number | null
          insurance_claim_id?: string | null
          cancellation_reason?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          patient_id?: string
          doctor_id?: string | null
          organization_id?: string | null
          appointment_type?: 'in-person' | 'telemedicine' | 'home-visit'
          status?: 'pending' | 'confirmed' | 'checked_in' | 'in_progress' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled'
          scheduled_at?: string
          duration_minutes?: number
          reason_for_visit?: string | null
          symptoms?: string[]
          ai_triage_result?: Json
          priority?: 'low' | 'normal' | 'urgent' | 'emergency'
          queue_number?: number | null
          waiting_room_token?: string | null
          video_room_url?: string | null
          consultation_notes?: string | null
          follow_up_required?: boolean
          follow_up_date?: string | null
          payment_status?: string
          payment_amount?: number | null
          insurance_claim_id?: string | null
          cancellation_reason?: string | null
          metadata?: Json
          updated_at?: string
        }
      }
      medical_records: {
        Row: {
          id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          updated_at?: string
        }
      }
      prescriptions: {
        Row: {
          id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          updated_at?: string
        }
      }
      vital_signs: {
        Row: {
          id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          updated_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          updated_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          updated_at?: string
        }
      }
      ai_conversations: {
        Row: {
          id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          updated_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          updated_at?: string
        }
      }
      subscription_plans: {
        Row: {
          id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          updated_at?: string
        }
      }
      lab_orders: {
        Row: {
          id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          updated_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          updated_at?: string
        }
      }
    }
    Views: {
      // Add your views here
    }
    Functions: {
      current_role: () => string
      current_organization_id: () => string
      is_platform_admin: () => boolean
      is_org_admin: (target_org: string) => boolean
    }
    Enums: {
      appointment_type: 'in-person' | 'telemedicine' | 'home-visit'
      appointment_status: 'pending' | 'confirmed' | 'checked_in' | 'in_progress' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled'
      priority: 'low' | 'normal' | 'urgent' | 'emergency'
      record_type: 'consultation' | 'lab_result' | 'imaging' | 'prescription' | 'vaccination' | 'surgery' | 'referral'
      prescription_status: 'active' | 'dispensed' | 'expired' | 'cancelled'
      notification_channel: 'in_app' | 'email' | 'sms' | 'push' | 'whatsapp'
      lab_order_status: 'ordered' | 'sample_collected' | 'processing' | 'completed' | 'cancelled'
      lab_priority: 'low' | 'normal' | 'urgent' | 'emergency' | 'routine' | 'stat' | 'critical'
      organization_type: 'clinic' | 'hospital' | 'individual' | 'pharmacy' | 'lab'
      subscription_plan: 'free' | 'starter' | 'professional' | 'enterprise'
      subscription_status: 'active' | 'inactive' | 'cancelled' | 'past_due'
      user_role: 'patient' | 'doctor' | 'nurse' | 'admin' | 'superadmin' | 'pharmacist' | 'lab_technician'
    }
    CompositeTypes: {
      // Add your composite types here
    }
  }
}

export type Tables<
  PublicTableNameOrOptions extends
    | keyof Database['public']['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = PublicTableNameOrOptions extends keyof Database['public']['Tables']
    ? PublicTableNameOrOptions
    : never
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName]
  : Database['public']['Tables'][TableName]

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof Database['public']['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = PublicTableNameOrOptions extends keyof Database['public']['Tables']
    ? PublicTableNameOrOptions
    : never
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName]['Insert']
  : Database['public']['Tables'][TableName]['Insert']

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof Database['public']['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = PublicTableNameOrOptions extends keyof Database['public']['Tables']
    ? PublicTableNameOrOptions
    : never
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName]['Update']
  : Database['public']['Tables'][TableName]['Update']

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof Database['public']['Enums']
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions['schema']]['Enums']
    : never = PublicEnumNameOrOptions extends keyof Database['public']['Enums']
    ? PublicEnumNameOrOptions
    : never
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions['schema']]['Enums'][EnumName]
  : Database['public']['Enums'][EnumName]

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof Database['public']['CompositeTypes']
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = PublicCompositeTypeNameOrOptions extends keyof Database['public']['CompositeTypes']
    ? PublicCompositeTypeNameOrOptions
    : never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : Database['public']['CompositeTypes'][CompositeTypeName]
