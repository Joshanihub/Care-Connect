export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

type FlexibleRow = {
  id: string
  created_at: string
  updated_at?: string | null
  [key: string]: any
}

type FlexibleTable = {
  Row: FlexibleRow
  Insert: { [key: string]: any }
  Update: { [key: string]: any }
  Relationships: []
}

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_conversations: {
        Row: {
          appointment_booked_id: string | null
          context: Json
          created_at: string
          id: string
          messages: Json[]
          organization_id: string | null
          resolved: boolean
          session_id: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          appointment_booked_id?: string | null
          context?: Json
          created_at?: string
          id?: string
          messages?: Json[]
          organization_id?: string | null
          resolved?: boolean
          session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          appointment_booked_id?: string | null
          context?: Json
          created_at?: string
          id?: string
          messages?: Json[]
          organization_id?: string | null
          resolved?: boolean
          session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_conversations_appointment_booked_id_fkey"
            columns: ["appointment_booked_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_conversations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_conversations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          ai_triage_result: Json
          appointment_type: string
          cancellation_reason: string | null
          consultation_notes: string | null
          created_at: string
          doctor_id: string | null
          duration_minutes: number
          follow_up_date: string | null
          follow_up_required: boolean
          id: string
          insurance_claim_id: string | null
          metadata: Json
          organization_id: string | null
          patient_id: string | null
          payment_amount: number | null
          payment_status: string
          priority: string
          queue_number: number | null
          reason_for_visit: string | null
          scheduled_at: string
          status: string
          symptoms: string[] | null
          updated_at: string
          video_room_url: string | null
          waiting_room_token: string | null
        }
        Insert: {
          ai_triage_result?: Json
          appointment_type: string
          cancellation_reason?: string | null
          consultation_notes?: string | null
          created_at?: string
          doctor_id?: string | null
          duration_minutes?: number
          follow_up_date?: string | null
          follow_up_required?: boolean
          id?: string
          insurance_claim_id?: string | null
          metadata?: Json
          organization_id?: string | null
          patient_id?: string | null
          payment_amount?: number | null
          payment_status?: string
          priority?: string
          queue_number?: number | null
          reason_for_visit?: string | null
          scheduled_at: string
          status?: string
          symptoms?: string[] | null
          updated_at?: string
          video_room_url?: string | null
          waiting_room_token?: string | null
        }
        Update: {
          ai_triage_result?: Json
          appointment_type?: string
          cancellation_reason?: string | null
          consultation_notes?: string | null
          created_at?: string
          doctor_id?: string | null
          duration_minutes?: number
          follow_up_date?: string | null
          follow_up_required?: boolean
          id?: string
          insurance_claim_id?: string | null
          metadata?: Json
          organization_id?: string | null
          patient_id?: string | null
          payment_amount?: number | null
          payment_status?: string
          priority?: string
          queue_number?: number | null
          reason_for_visit?: string | null
          scheduled_at?: string
          status?: string
          symptoms?: string[] | null
          updated_at?: string
          video_room_url?: string | null
          waiting_room_token?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointments_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          ip_address: unknown
          new_data: Json | null
          old_data: Json | null
          resource_id: string | null
          resource_type: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          ip_address?: unknown
          new_data?: Json | null
          old_data?: Json | null
          resource_id?: string | null
          resource_type: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          ip_address?: unknown
          new_data?: Json | null
          old_data?: Json | null
          resource_id?: string | null
          resource_type?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      doctors: {
        Row: {
          availability_schedule: Json
          avg_rating: number
          bio: string | null
          consultation_fee: number | null
          created_at: string
          id: string
          is_accepting_patients: boolean
          is_available_telemedicine: boolean
          languages: string[] | null
          license_number: string
          location: unknown
          organization_id: string | null
          qualifications: Json[] | null
          specializations: string[]
          sub_specializations: string[] | null
          telemedicine_fee: number | null
          total_patients: number
          total_reviews: number
          updated_at: string
          years_of_experience: number | null
        }
        Insert: {
          availability_schedule?: Json
          avg_rating?: number
          bio?: string | null
          consultation_fee?: number | null
          created_at?: string
          id: string
          is_accepting_patients?: boolean
          is_available_telemedicine?: boolean
          languages?: string[] | null
          license_number: string
          location?: unknown
          organization_id?: string | null
          qualifications?: Json[] | null
          specializations?: string[]
          sub_specializations?: string[] | null
          telemedicine_fee?: number | null
          total_patients?: number
          total_reviews?: number
          updated_at?: string
          years_of_experience?: number | null
        }
        Update: {
          availability_schedule?: Json
          avg_rating?: number
          bio?: string | null
          consultation_fee?: number | null
          created_at?: string
          id?: string
          is_accepting_patients?: boolean
          is_available_telemedicine?: boolean
          languages?: string[] | null
          license_number?: string
          location?: unknown
          organization_id?: string | null
          qualifications?: Json[] | null
          specializations?: string[]
          sub_specializations?: string[] | null
          telemedicine_fee?: number | null
          total_patients?: number
          total_reviews?: number
          updated_at?: string
          years_of_experience?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "doctors_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "doctors_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      email_verifications: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          token: string
          user_id: string
          verified_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          expires_at: string
          id?: string
          token: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          token?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      lab_orders: {
        Row: {
          appointment_id: string | null
          completed_at: string | null
          created_at: string
          doctor_id: string | null
          id: string
          lab_id: string | null
          notes: string | null
          ordered_at: string
          organization_id: string | null
          patient_id: string | null
          priority: string
          result_file_url: string | null
          results: Json
          status: string
          tests: Json[]
          updated_at: string
        }
        Insert: {
          appointment_id?: string | null
          completed_at?: string | null
          created_at?: string
          doctor_id?: string | null
          id?: string
          lab_id?: string | null
          notes?: string | null
          ordered_at?: string
          organization_id?: string | null
          patient_id?: string | null
          priority?: string
          result_file_url?: string | null
          results?: Json
          status?: string
          tests?: Json[]
          updated_at?: string
        }
        Update: {
          appointment_id?: string | null
          completed_at?: string | null
          created_at?: string
          doctor_id?: string | null
          id?: string
          lab_id?: string | null
          notes?: string | null
          ordered_at?: string
          organization_id?: string | null
          patient_id?: string | null
          priority?: string
          result_file_url?: string | null
          results?: Json
          status?: string
          tests?: Json[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lab_orders_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_orders_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_orders_lab_id_fkey"
            columns: ["lab_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_orders_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_orders_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      medical_records: {
        Row: {
          appointment_id: string | null
          attachments: Json[] | null
          created_at: string
          description: string | null
          diagnosis: string[] | null
          doctor_id: string | null
          findings: string | null
          icd_10_codes: string[] | null
          id: string
          is_confidential: boolean
          organization_id: string | null
          patient_id: string | null
          record_type: string
          title: string
          updated_at: string
        }
        Insert: {
          appointment_id?: string | null
          attachments?: Json[] | null
          created_at?: string
          description?: string | null
          diagnosis?: string[] | null
          doctor_id?: string | null
          findings?: string | null
          icd_10_codes?: string[] | null
          id?: string
          is_confidential?: boolean
          organization_id?: string | null
          patient_id?: string | null
          record_type: string
          title: string
          updated_at?: string
        }
        Update: {
          appointment_id?: string | null
          attachments?: Json[] | null
          created_at?: string
          description?: string | null
          diagnosis?: string[] | null
          doctor_id?: string | null
          findings?: string | null
          icd_10_codes?: string[] | null
          id?: string
          is_confidential?: boolean
          organization_id?: string | null
          patient_id?: string | null
          record_type?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "medical_records_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_records_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_records_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          channel: string
          created_at: string
          data: Json
          id: string
          is_read: boolean
          organization_id: string | null
          read_at: string | null
          sent_at: string | null
          title: string
          type: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          body: string
          channel?: string
          created_at?: string
          data?: Json
          id?: string
          is_read?: boolean
          organization_id?: string | null
          read_at?: string | null
          sent_at?: string | null
          title: string
          type: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          body?: string
          channel?: string
          created_at?: string
          data?: Json
          id?: string
          is_read?: boolean
          organization_id?: string | null
          read_at?: string | null
          sent_at?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          logo_url: string | null
          metadata: Json
          name: string
          settings: Json
          slug: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_plan: string
          subscription_status: string | null
          type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          metadata?: Json
          name: string
          settings?: Json
          slug: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_plan?: string
          subscription_status?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          metadata?: Json
          name?: string
          settings?: Json
          slug?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_plan?: string
          subscription_status?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      patients: {
        Row: {
          allergies: string[] | null
          chronic_conditions: string[] | null
          created_at: string
          current_medications: Json[] | null
          family_history: Json
          id: string
          insurance_policy_number: string | null
          insurance_provider: string | null
          lifestyle_info: Json
          medical_record_number: string
          organization_id: string | null
          preferred_doctor_id: string | null
          updated_at: string
        }
        Insert: {
          allergies?: string[] | null
          chronic_conditions?: string[] | null
          created_at?: string
          current_medications?: Json[] | null
          family_history?: Json
          id: string
          insurance_policy_number?: string | null
          insurance_provider?: string | null
          lifestyle_info?: Json
          medical_record_number: string
          organization_id?: string | null
          preferred_doctor_id?: string | null
          updated_at?: string
        }
        Update: {
          allergies?: string[] | null
          chronic_conditions?: string[] | null
          created_at?: string
          current_medications?: Json[] | null
          family_history?: Json
          id?: string
          insurance_policy_number?: string | null
          insurance_provider?: string | null
          lifestyle_info?: Json
          medical_record_number?: string
          organization_id?: string | null
          preferred_doctor_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "patients_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patients_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patients_preferred_doctor_id_fkey"
            columns: ["preferred_doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          appointment_id: string | null
          created_at: string
          currency: string
          id: string
          insurance_covered: number
          organization_id: string | null
          patient_id: string | null
          patient_paid: number | null
          payment_method: string | null
          receipt_url: string | null
          refunded_at: string | null
          status: string
          stripe_payment_intent_id: string | null
          updated_at: string
        }
        Insert: {
          amount: number
          appointment_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          insurance_covered?: number
          organization_id?: string | null
          patient_id?: string | null
          patient_paid?: number | null
          payment_method?: string | null
          receipt_url?: string | null
          refunded_at?: string | null
          status: string
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          appointment_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          insurance_covered?: number
          organization_id?: string | null
          patient_id?: string | null
          patient_paid?: number | null
          payment_method?: string | null
          receipt_url?: string | null
          refunded_at?: string | null
          status?: string
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      prescriptions: {
        Row: {
          appointment_id: string | null
          created_at: string
          diagnosis: string | null
          dispensed_at: string | null
          doctor_id: string | null
          id: string
          medications: Json[]
          notes: string | null
          organization_id: string | null
          patient_id: string | null
          pharmacy_id: string | null
          qr_code: string | null
          refills_allowed: number
          refills_used: number
          status: string
          updated_at: string
          valid_until: string | null
        }
        Insert: {
          appointment_id?: string | null
          created_at?: string
          diagnosis?: string | null
          dispensed_at?: string | null
          doctor_id?: string | null
          id?: string
          medications: Json[]
          notes?: string | null
          organization_id?: string | null
          patient_id?: string | null
          pharmacy_id?: string | null
          qr_code?: string | null
          refills_allowed?: number
          refills_used?: number
          status?: string
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          appointment_id?: string | null
          created_at?: string
          diagnosis?: string | null
          dispensed_at?: string | null
          doctor_id?: string | null
          id?: string
          medications?: Json[]
          notes?: string | null
          organization_id?: string | null
          patient_id?: string | null
          pharmacy_id?: string | null
          qr_code?: string | null
          refills_allowed?: number
          refills_used?: number
          status?: string
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prescriptions_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: Json
          avatar_url: string | null
          blood_type: string | null
          created_at: string
          date_of_birth: string | null
          emergency_contact: Json
          first_name: string
          gender: string | null
          id: string
          id_number: string | null
          is_verified: boolean
          last_name: string
          nationality: string | null
          onboarding_completed: boolean
          organization_id: string | null
          phone: string | null
          preferences: Json
          role: string
          updated_at: string
        }
        Insert: {
          address?: Json
          avatar_url?: string | null
          blood_type?: string | null
          created_at?: string
          date_of_birth?: string | null
          emergency_contact?: Json
          first_name: string
          gender?: string | null
          id: string
          id_number?: string | null
          is_verified?: boolean
          last_name: string
          nationality?: string | null
          onboarding_completed?: boolean
          organization_id?: string | null
          phone?: string | null
          preferences?: Json
          role: string
          updated_at?: string
        }
        Update: {
          address?: Json
          avatar_url?: string | null
          blood_type?: string | null
          created_at?: string
          date_of_birth?: string | null
          emergency_contact?: Json
          first_name?: string
          gender?: string | null
          id?: string
          id_number?: string | null
          is_verified?: boolean
          last_name?: string
          nationality?: string | null
          onboarding_completed?: boolean
          organization_id?: string | null
          phone?: string | null
          preferences?: Json
          role?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          appointment_id: string | null
          categories: Json
          comment: string | null
          created_at: string
          doctor_id: string | null
          doctor_response: string | null
          id: string
          is_anonymous: boolean
          is_verified: boolean
          organization_id: string | null
          patient_id: string | null
          rating: number
          updated_at: string
        }
        Insert: {
          appointment_id?: string | null
          categories?: Json
          comment?: string | null
          created_at?: string
          doctor_id?: string | null
          doctor_response?: string | null
          id?: string
          is_anonymous?: boolean
          is_verified?: boolean
          organization_id?: string | null
          patient_id?: string | null
          rating: number
          updated_at?: string
        }
        Update: {
          appointment_id?: string | null
          categories?: Json
          comment?: string | null
          created_at?: string
          doctor_id?: string | null
          doctor_response?: string | null
          id?: string
          is_anonymous?: boolean
          is_verified?: boolean
          organization_id?: string | null
          patient_id?: string | null
          rating?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: true
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          created_at: string
          description: string | null
          features: Json
          id: string
          is_active: boolean
          limits: Json
          name: string
          price_monthly: number | null
          price_yearly: number | null
          stripe_price_id_monthly: string | null
          stripe_price_id_yearly: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          features?: Json
          id?: string
          is_active?: boolean
          limits?: Json
          name: string
          price_monthly?: number | null
          price_yearly?: number | null
          stripe_price_id_monthly?: string | null
          stripe_price_id_yearly?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          features?: Json
          id?: string
          is_active?: boolean
          limits?: Json
          name?: string
          price_monthly?: number | null
          price_yearly?: number | null
          stripe_price_id_monthly?: string | null
          stripe_price_id_yearly?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      vital_signs: {
        Row: {
          appointment_id: string | null
          blood_glucose: number | null
          blood_pressure_diastolic: number | null
          blood_pressure_systolic: number | null
          bmi: number | null
          created_at: string
          heart_rate: number | null
          height: number | null
          id: string
          notes: string | null
          organization_id: string | null
          oxygen_saturation: number | null
          pain_level: number | null
          patient_id: string | null
          recorded_at: string
          recorded_by: string | null
          respiratory_rate: number | null
          temperature: number | null
          updated_at: string
          weight: number | null
        }
        Insert: {
          appointment_id?: string | null
          blood_glucose?: number | null
          blood_pressure_diastolic?: number | null
          blood_pressure_systolic?: number | null
          bmi?: number | null
          created_at?: string
          heart_rate?: number | null
          height?: number | null
          id?: string
          notes?: string | null
          organization_id?: string | null
          oxygen_saturation?: number | null
          pain_level?: number | null
          patient_id?: string | null
          recorded_at?: string
          recorded_by?: string | null
          respiratory_rate?: number | null
          temperature?: number | null
          updated_at?: string
          weight?: number | null
        }
        Update: {
          appointment_id?: string | null
          blood_glucose?: number | null
          blood_pressure_diastolic?: number | null
          blood_pressure_systolic?: number | null
          bmi?: number | null
          created_at?: string
          heart_rate?: number | null
          height?: number | null
          id?: string
          notes?: string | null
          organization_id?: string | null
          oxygen_saturation?: number | null
          pain_level?: number | null
          patient_id?: string | null
          recorded_at?: string
          recorded_by?: string | null
          respiratory_rate?: number | null
          temperature?: number | null
          updated_at?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vital_signs_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vital_signs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vital_signs_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vital_signs_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      emergency_notifications: FlexibleTable
      help_faqs: FlexibleTable
      home_visit_requests: FlexibleTable
      home_visit_service_areas: FlexibleTable
      kiosk_bookings: FlexibleTable
      recording_consent_requests: FlexibleTable
      symptoms: FlexibleTable
      telemedicine_analytics: FlexibleTable
      telemedicine_call_logs: FlexibleTable
      telemedicine_emergencies: FlexibleTable
      telemedicine_kiosks: FlexibleTable
      telemedicine_messages: FlexibleTable
      user_settings: FlexibleTable
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_organization_id: { Args: never; Returns: string }
      current_role: { Args: never; Returns: string }
      is_org_admin: { Args: { target_org: string }; Returns: boolean }
      is_platform_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
