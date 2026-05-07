// Generated-style database types for the CareConnect Supabase schema.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

type Role = 'patient' | 'doctor' | 'nurse' | 'admin' | 'superadmin' | 'pharmacist' | 'lab_technician'
type OrganizationType = 'clinic' | 'hospital' | 'individual' | 'pharmacy' | 'lab'
type AppointmentType = 'in-person' | 'telemedicine' | 'home-visit'
type AppointmentStatus = 'pending' | 'confirmed' | 'checked_in' | 'in_progress' | 'completed' | 'cancelled' | 'no_show' | 'rescheduled'
type Priority = 'low' | 'normal' | 'urgent' | 'emergency' | 'routine' | 'stat' | 'critical'
type RecordType = 'consultation' | 'lab_result' | 'imaging' | 'prescription' | 'vaccination' | 'surgery' | 'referral'
type PrescriptionStatus = 'active' | 'dispensed' | 'expired' | 'cancelled'
type LabOrderStatus = 'ordered' | 'sample_collected' | 'processing' | 'completed' | 'cancelled'
type NotificationChannel = 'in_app' | 'email' | 'sms' | 'push' | 'whatsapp'

type Table<T> = {
  Row: T
  Insert: Partial<T>
  Update: Partial<T>
  Relationships: []
}

type LabTest = {
  test_type: string
  description?: string
  instructions?: string
}

type Medication = {
  name: string
  dosage?: string
  frequency?: string
  duration?: string
  instructions?: string
  quantity?: string
}

type Organization = {
  id: string
  name: string
  slug: string
  logo_url: string | null
  type: OrganizationType
  subscription_plan: string
  subscription_status: string | null
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  settings: Json
  metadata: Json
  is_active: boolean
  created_at: string
  updated_at: string
}

type Profile = {
  id: string
  organization_id: string | null
  role: Role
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

type Doctor = {
  id: string
  organization_id: string | null
  license_number: string
  specializations: string[]
  sub_specializations: string[] | null
  qualifications: Json[] | null
  years_of_experience: number | null
  languages: string[] | null
  consultation_fee: number | null
  telemedicine_fee: number | null
  bio: string | null
  availability_schedule: Json
  avg_rating: number
  total_reviews: number
  total_patients: number
  is_available_telemedicine: boolean
  is_accepting_patients: boolean
  location: Json | null
  created_at: string
  updated_at: string
}

type Patient = {
  id: string
  organization_id: string | null
  medical_record_number: string
  insurance_provider: string | null
  insurance_policy_number: string | null
  allergies: string[] | null
  chronic_conditions: string[] | null
  current_medications: Medication[] | null
  family_history: Json
  lifestyle_info: Json
  preferred_doctor_id: string | null
  created_at: string
  updated_at: string
}

type Appointment = {
  id: string
  patient_id: string | null
  doctor_id: string | null
  organization_id: string | null
  appointment_type: AppointmentType
  status: AppointmentStatus
  scheduled_at: string
  duration_minutes: number
  reason_for_visit: string | null
  symptoms: string[] | null
  ai_triage_result: Json
  priority: Priority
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

type MedicalRecord = {
  id: string
  patient_id: string | null
  doctor_id: string | null
  appointment_id: string | null
  organization_id: string | null
  record_type: RecordType
  title: string
  description: string | null
  findings: string | null
  diagnosis: string[] | null
  icd_10_codes: string[] | null
  attachments: Json[] | null
  is_confidential: boolean
  created_at: string
  updated_at: string
}

type Prescription = {
  id: string
  patient_id: string | null
  doctor_id: string | null
  appointment_id: string | null
  organization_id: string | null
  medications: Medication[]
  diagnosis: string | null
  notes: string | null
  status: PrescriptionStatus
  dispensed_at: string | null
  pharmacy_id: string | null
  qr_code: string | null
  valid_until: string | null
  refills_allowed: number
  refills_used: number
  created_at: string
  updated_at: string
}

type VitalSigns = {
  id: string
  patient_id: string | null
  recorded_by: string | null
  appointment_id: string | null
  organization_id: string | null
  temperature: number | null
  blood_pressure_systolic: number | null
  blood_pressure_diastolic: number | null
  heart_rate: number | null
  respiratory_rate: number | null
  oxygen_saturation: number | null
  weight: number | null
  height: number | null
  bmi: number | null
  blood_glucose: number | null
  pain_level: number | null
  notes: string | null
  recorded_at: string
  created_at: string
  updated_at: string
}

type Review = {
  id: string
  patient_id: string | null
  doctor_id: string | null
  appointment_id: string | null
  organization_id: string | null
  rating: number
  categories: Json
  comment: string | null
  is_anonymous: boolean
  is_verified: boolean
  doctor_response: string | null
  created_at: string
  updated_at: string
}

type Notification = {
  id: string
  user_id: string | null
  organization_id: string | null
  type: string
  title: string
  body: string
  data: Json
  channel: NotificationChannel
  is_read: boolean
  sent_at: string | null
  read_at: string | null
  created_at: string
  updated_at: string
}

type AiConversation = {
  id: string
  user_id: string | null
  organization_id: string | null
  session_id: string | null
  messages: Json[]
  context: Json
  resolved: boolean
  appointment_booked_id: string | null
  created_at: string
  updated_at: string
}

type Payment = {
  id: string
  appointment_id: string | null
  patient_id: string | null
  organization_id: string | null
  stripe_payment_intent_id: string | null
  amount: number
  currency: string
  status: string
  payment_method: string | null
  insurance_covered: number
  patient_paid: number | null
  receipt_url: string | null
  refunded_at: string | null
  created_at: string
  updated_at: string
}

type SubscriptionPlan = {
  id: string
  name: string
  description: string | null
  price_monthly: number | null
  price_yearly: number | null
  stripe_price_id_monthly: string | null
  stripe_price_id_yearly: string | null
  features: Json
  limits: Json
  is_active: boolean
  created_at: string
  updated_at: string
}

type LabOrder = {
  id: string
  patient_id: string | null
  doctor_id: string | null
  appointment_id: string | null
  organization_id: string | null
  tests: LabTest[]
  status: LabOrderStatus
  priority: Priority
  results: Json
  result_file_url: string | null
  lab_id: string | null
  notes: string | null
  ordered_at: string
  completed_at: string | null
  created_at: string
  updated_at: string
}

type AuditLog = {
  id: string
  user_id: string | null
  action: string
  resource_type: string
  resource_id: string | null
  old_data: Json
  new_data: Json
  ip_address: string | null
  user_agent: string | null
  created_at: string
}

export interface Database {
  public: {
    Tables: {
      organizations: Table<Organization>
      profiles: Table<Profile>
      doctors: Table<Doctor>
      patients: Table<Patient>
      appointments: Table<Appointment>
      medical_records: Table<MedicalRecord>
      prescriptions: Table<Prescription>
      vital_signs: Table<VitalSigns>
      reviews: Table<Review>
      notifications: Table<Notification>
      ai_conversations: Table<AiConversation>
      payments: Table<Payment>
      subscription_plans: Table<SubscriptionPlan>
      lab_orders: Table<LabOrder>
      audit_logs: Table<AuditLog>
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
