import { z } from 'zod'
import { Database } from '@/types/database'

// Common validation patterns
const uuidSchema = z.string().uuid('Invalid ID format')
const emailSchema = z.string().email('Invalid email address')
const phoneSchema = z.string().regex(/^\+?[\d\s\-\(\)]+$/, 'Invalid phone number format')
const dateSchema = z.string().datetime('Invalid date format')
const positiveNumberSchema = z.number().positive('Must be a positive number')
const nonEmptyStringSchema = z.string().min(1, 'This field is required')

// Profile validation schemas
export const profileSchema = z.object({
  id: uuidSchema.optional(),
  organization_id: uuidSchema.nullable(),
  role: z.enum(['patient', 'doctor', 'nurse', 'admin', 'superadmin', 'pharmacist', 'lab_technician']),
  first_name: z.string().min(1, 'First name is required').max(50, 'First name must be 50 characters or less'),
  last_name: z.string().min(1, 'Last name is required').max(50, 'Last name must be 50 characters or less'),
  email: emailSchema,
  phone: phoneSchema.optional(),
  date_of_birth: dateSchema.optional(),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).optional(),
  address: z.string().max(255, 'Address must be 255 characters or less').optional(),
  city: z.string().max(100, 'City must be 100 characters or less').optional(),
  state: z.string().max(50, 'State must be 50 characters or less').optional(),
  zip_code: z.string().max(20, 'ZIP code must be 20 characters or less').optional(),
  country: z.string().max(50, 'Country must be 50 characters or less').optional(),
  emergency_contact: z.string().max(255, 'Emergency contact must be 255 characters or less').optional(),
  avatar_url: z.string().url('Invalid avatar URL').optional(),
  license_number: z.string().max(50, 'License number must be 50 characters or less').optional(),
  specialization: z.string().max(100, 'Specialization must be 100 characters or less').optional(),
  education: z.string().max(500, 'Education must be 500 characters or less').optional(),
  experience_years: z.number().min(0).max(50).optional(),
  consultation_fee: positiveNumberSchema.optional(),
  bio: z.string().max(1000, 'Bio must be 1000 characters or less').optional(),
  is_active: z.boolean().default(true),
  email_verified: z.boolean().default(false),
  phone_verified: z.boolean().default(false),
  last_login: dateSchema.nullable(),
  created_at: dateSchema.optional(),
  updated_at: dateSchema.optional(),
})

// Organization validation schema
export const organizationSchema = z.object({
  id: uuidSchema.optional(),
  name: z.string().min(1, 'Organization name is required').max(100, 'Name must be 100 characters or less'),
  description: z.string().max(500, 'Description must be 500 characters or less').optional(),
  address: z.string().max(255, 'Address must be 255 characters or less').optional(),
  city: z.string().max(100, 'City must be 100 characters or less').optional(),
  state: z.string().max(50, 'State must be 50 characters or less').optional(),
  zip_code: z.string().max(20, 'ZIP code must be 20 characters or less').optional(),
  country: z.string().max(50, 'Country must be 50 characters or less').optional(),
  phone: phoneSchema.optional(),
  email: emailSchema.optional(),
  website: z.string().url('Invalid website URL').optional(),
  logo_url: z.string().url('Invalid logo URL').optional(),
  subscription_plan: z.enum(['free', 'starter', 'professional', 'enterprise']).default('free'),
  subscription_status: z.enum(['active', 'inactive', 'cancelled', 'past_due']).default('active'),
  max_doctors: z.number().min(1).max(1000).default(1),
  max_patients: z.number().min(1).max(100000).default(50),
  max_appointments_per_month: z.number().min(1).max(10000).default(100),
  is_active: z.boolean().default(true),
  settings: z.record(z.any()).optional(),
  created_at: dateSchema.optional(),
  updated_at: dateSchema.optional(),
})

// Doctor validation schema
export const doctorSchema = z.object({
  id: uuidSchema.optional(),
  profile_id: uuidSchema,
  organization_id: uuidSchema,
  license_number: z.string().min(1, 'License number is required').max(50, 'License number must be 50 characters or less'),
  specialization: z.string().min(1, 'Specialization is required').max(100, 'Specialization must be 100 characters or less'),
  education: z.string().max(500, 'Education must be 500 characters or less').optional(),
  experience_years: z.number().min(0).max(50).default(0),
  bio: z.string().max(1000, 'Bio must be 1000 characters or less').optional(),
  consultation_fee: positiveNumberSchema.optional(),
  is_available: z.boolean().default(true),
  availability_schedule: z.record(z.any()).optional(),
  created_at: dateSchema.optional(),
  updated_at: dateSchema.optional(),
})

// Patient validation schema
export const patientSchema = z.object({
  id: uuidSchema.optional(),
  profile_id: uuidSchema,
  organization_id: uuidSchema,
  medical_record_number: z.string().max(50, 'Medical record number must be 50 characters or less').optional(),
  blood_type: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).optional(),
  allergies: z.string().max(500, 'Allergies must be 500 characters or less').optional(),
  chronic_conditions: z.string().max(500, 'Chronic conditions must be 500 characters or less').optional(),
  medications: z.string().max(500, 'Medications must be 500 characters or less').optional(),
  emergency_contact_name: z.string().max(100, 'Emergency contact name must be 100 characters or less').optional(),
  emergency_contact_phone: phoneSchema.optional(),
  emergency_contact_relationship: z.string().max(50, 'Emergency contact relationship must be 50 characters or less').optional(),
  insurance_provider: z.string().max(100, 'Insurance provider must be 100 characters or less').optional(),
  insurance_policy_number: z.string().max(50, 'Insurance policy number must be 50 characters or less').optional(),
  preferred_language: z.string().max(50, 'Preferred language must be 50 characters or less').optional(),
  created_at: dateSchema.optional(),
  updated_at: dateSchema.optional(),
})

// Appointment validation schema
export const appointmentSchema = z.object({
  id: uuidSchema.optional(),
  patient_id: uuidSchema,
  doctor_id: uuidSchema,
  organization_id: uuidSchema,
  appointment_type: z.enum(['consultation', 'follow_up', 'urgent_care', 'surgery', 'lab_test', 'imaging', 'vaccination', 'check_up']),
  reason_for_visit: z.string().min(1, 'Reason for visit is required').max(500, 'Reason for visit must be 500 characters or less'),
  scheduled_at: dateSchema,
  duration_minutes: z.number().min(15).max(480).default(30),
  status: z.enum(['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show']).default('pending'),
  priority: z.enum(['routine', 'urgent', 'stat', 'critical']).default('routine'),
  notes: z.string().max(1000, 'Notes must be 1000 characters or less').optional(),
  video_room_url: z.string().url('Invalid video room URL').nullable().optional(),
  video_room_id: z.string().max(100, 'Video room ID must be 100 characters or less').optional(),
  is_video_consultation: z.boolean().default(false),
  fee: positiveNumberSchema.optional(),
  payment_status: z.enum(['pending', 'paid', 'refunded']).default('pending'),
  payment_id: uuidSchema.nullable().optional(),
  created_at: dateSchema.optional(),
  updated_at: dateSchema.optional(),
})

// Medical record validation schema
export const medicalRecordSchema = z.object({
  id: uuidSchema.optional(),
  patient_id: uuidSchema,
  doctor_id: uuidSchema,
  organization_id: uuidSchema,
  appointment_id: uuidSchema.nullable().optional(),
  record_type: z.enum(['consultation', 'lab_result', 'imaging', 'prescription', 'vaccination', 'surgery', 'referral']),
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less'),
  description: z.string().max(1000, 'Description must be 1000 characters or less').optional(),
  findings: z.string().max(2000, 'Findings must be 2000 characters or less').optional(),
  diagnosis: z.array(z.string().max(200, 'Diagnosis must be 200 characters or less')).default([]),
  icd_10_codes: z.array(z.string().max(20, 'ICD-10 code must be 20 characters or less')).default([]),
  treatment_plan: z.string().max(2000, 'Treatment plan must be 2000 characters or less').optional(),
  medications: z.array(z.object({
    name: z.string().min(1, 'Medication name is required').max(100, 'Medication name must be 100 characters or less'),
    dosage: z.string().max(50, 'Dosage must be 50 characters or less'),
    frequency: z.string().max(100, 'Frequency must be 100 characters or less'),
    duration: z.string().max(50, 'Duration must be 50 characters or less'),
    instructions: z.string().max(500, 'Instructions must be 500 characters or less'),
  })).default([]),
  attachments: z.array(z.object({
    name: z.string().min(1, 'Attachment name is required'),
    type: z.string().min(1, 'Attachment type is required'),
    size: positiveNumberSchema,
    url: z.string().url('Invalid attachment URL'),
  })).default([]),
  is_confidential: z.boolean().default(false),
  created_at: dateSchema.optional(),
  updated_at: dateSchema.optional(),
})

// Prescription validation schema
export const prescriptionSchema = z.object({
  id: uuidSchema.optional(),
  patient_id: uuidSchema,
  doctor_id: uuidSchema,
  organization_id: uuidSchema,
  appointment_id: uuidSchema.nullable().optional(),
  medications: z.array(z.object({
    name: z.string().min(1, 'Medication name is required').max(100, 'Medication name must be 100 characters or less'),
    dosage: z.string().max(50, 'Dosage must be 50 characters or less'),
    frequency: z.string().max(100, 'Frequency must be 100 characters or less'),
    duration: z.string().max(50, 'Duration must be 50 characters or less'),
    instructions: z.string().max(500, 'Instructions must be 500 characters or less'),
    quantity: z.string().max(50, 'Quantity must be 50 characters or less'),
  })).min(1, 'At least one medication is required'),
  diagnosis: z.string().max(500, 'Diagnosis must be 500 characters or less').optional(),
  notes: z.string().max(1000, 'Notes must be 1000 characters or less').optional(),
  valid_until: dateSchema.optional(),
  refills_allowed: z.number().min(0).max(12).default(0),
  refills_used: z.number().min(0).default(0),
  status: z.enum(['active', 'expired', 'dispensed', 'cancelled']).default('active'),
  qr_code: z.string().max(255, 'QR code must be 255 characters or less').optional(),
  dispensed_at: dateSchema.nullable().optional(),
  pharmacy_id: uuidSchema.nullable().optional(),
  created_at: dateSchema.optional(),
  updated_at: dateSchema.optional(),
})

// Lab order validation schema
export const labOrderSchema = z.object({
  id: uuidSchema.optional(),
  patient_id: uuidSchema,
  doctor_id: uuidSchema,
  organization_id: uuidSchema,
  appointment_id: uuidSchema.nullable().optional(),
  tests: z.array(z.object({
    test_type: z.string().min(1, 'Test type is required').max(100, 'Test type must be 100 characters or less'),
    description: z.string().max(500, 'Test description must be 500 characters or less'),
    instructions: z.string().max(500, 'Test instructions must be 500 characters or less'),
  })).min(1, 'At least one test is required'),
  status: z.enum(['ordered', 'sample_collected', 'processing', 'completed', 'cancelled']).default('ordered'),
  priority: z.enum(['routine', 'urgent', 'stat', 'critical']).default('routine'),
  notes: z.string().max(1000, 'Notes must be 1000 characters or less').optional(),
  results: z.record(z.any()).optional(),
  result_file_url: z.string().url('Invalid result file URL').nullable().optional(),
  lab_id: uuidSchema.nullable().optional(),
  ordered_at: dateSchema.optional(),
  completed_at: dateSchema.nullable().optional(),
  created_at: dateSchema.optional(),
  updated_at: dateSchema.optional(),
})

// Notification validation schema
export const notificationSchema = z.object({
  id: uuidSchema.optional(),
  user_id: uuidSchema,
  organization_id: uuidSchema.nullable().optional(),
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less'),
  body: z.string().min(1, 'Body is required').max(1000, 'Body must be 1000 characters or less'),
  type: z.enum(['appointment', 'message', 'health', 'alert', 'system', 'payment', 'prescription', 'lab_result']),
  is_read: z.boolean().default(false),
  read_at: dateSchema.nullable().optional(),
  action_url: z.string().url('Invalid action URL').optional(),
  metadata: z.record(z.any()).optional(),
  created_at: dateSchema.optional(),
  updated_at: dateSchema.optional(),
})

// Payment validation schema
export const paymentSchema = z.object({
  id: uuidSchema.optional(),
  user_id: uuidSchema,
  organization_id: uuidSchema.nullable().optional(),
  appointment_id: uuidSchema.nullable().optional(),
  amount: positiveNumberSchema,
  currency: z.string().length(3, 'Currency must be 3 characters').default('USD'),
  payment_method: z.enum(['card', 'bank_transfer', 'cash', 'insurance', 'subscription']),
  status: z.enum(['pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled']).default('pending'),
  stripe_payment_intent_id: z.string().max(255, 'Stripe payment intent ID must be 255 characters or less').optional(),
  stripe_checkout_session_id: z.string().max(255, 'Stripe checkout session ID must be 255 characters or less').optional(),
  description: z.string().max(255, 'Description must be 255 characters or less').optional(),
  metadata: z.record(z.any()).optional(),
  created_at: dateSchema.optional(),
  updated_at: dateSchema.optional(),
})

// AI symptom checker request validation
export const symptomCheckRequestSchema = z.object({
  symptoms: z.array(z.string().min(1, 'Symptom is required').max(200, 'Symptom must be 200 characters or less')).min(1, 'At least one symptom is required'),
  duration: z.string().max(100, 'Duration must be 100 characters or less').optional(),
  severity: z.enum(['mild', 'moderate', 'severe']).optional(),
  additional_info: z.string().max(1000, 'Additional info must be 1000 characters or less').optional(),
  age: z.number().min(0).max(120).optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  medical_history: z.string().max(1000, 'Medical history must be 1000 characters or less').optional(),
  medications: z.string().max(500, 'Medications must be 500 characters or less').optional(),
  allergies: z.string().max(500, 'Allergies must be 500 characters or less').optional(),
})

// API request validation schemas
export const createAppointmentRequestSchema = appointmentSchema.pick({
  doctor_id: true,
  appointment_type: true,
  reason_for_visit: true,
  scheduled_at: true,
  duration_minutes: true,
  priority: true,
  notes: true,
  is_video_consultation: true,
}).extend({
  patient_id: uuidSchema.optional(), // Will be set from auth context
})

export const updateProfileRequestSchema = profileSchema.pick({
  first_name: true,
  last_name: true,
  phone: true,
  address: true,
  city: true,
  state: true,
  zip_code: true,
  country: true,
  emergency_contact: true,
  bio: true,
  specialization: true,
  experience_years: true,
  consultation_fee: true,
}).partial()

export const createPrescriptionRequestSchema = prescriptionSchema.pick({
  medications: true,
  diagnosis: true,
  notes: true,
  valid_until: true,
  refills_allowed: true,
}).extend({
  patient_id: uuidSchema.optional(), // Will be set from context
  doctor_id: uuidSchema.optional(), // Will be set from context
  appointment_id: uuidSchema.optional(),
})

export const createLabOrderRequestSchema = labOrderSchema.pick({
  tests: true,
  priority: true,
  notes: true,
}).extend({
  patient_id: uuidSchema.optional(), // Will be set from context
  doctor_id: uuidSchema.optional(), // Will be set from context
  appointment_id: uuidSchema.optional(),
})

// Sanitization functions
export const sanitizeString = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove potential JavaScript URLs
    .replace(/on\w+=/gi, '') // Remove potential event handlers
}

export const sanitizeEmail = (email: string): string => {
  return email.toLowerCase().trim()
}

export const sanitizePhone = (phone: string): string => {
  return phone.replace(/[^\d+\-\s\(\)]/g, '')
}

export const sanitizeHtml = (html: string): string => {
  // Basic HTML sanitization - in production, use a library like DOMPurify
  return html
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .replace(/<iframe[^>]*>.*?<\/iframe>/gi, '')
    .replace(/<object[^>]*>.*?<\/object>/gi, '')
    .replace(/<embed[^>]*>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
}

// Validation helpers
export const validateUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(uuid)
}

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^\+?[\d\s\-\(\)]+$/
  return phoneRegex.test(phone)
}

export const validateDate = (date: string): boolean => {
  const parsedDate = new Date(date)
  return !isNaN(parsedDate.getTime()) && parsedDate.toISOString() === date
}

export const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = []
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long')
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter')
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter')
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number')
  }
  
  if (!/[!@#$%^&*]/.test(password)) {
    errors.push('Password must contain at least one special character')
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

// Rate limiting validation
export const validateRateLimit = (userId: string, action: string, maxRequests: number = 10): boolean => {
  // This would typically use Redis or a database to track requests
  // For now, return true (implement in production)
  return true
}

// Input sanitization middleware
export const sanitizeInput = (data: Record<string, any>): Record<string, any> => {
  const sanitized: Record<string, any> = {}
  
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value)
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeInput(value)
    } else {
      sanitized[key] = value
    }
  }
  
  return sanitized
}

// Export all schemas for use in API routes
export const schemas = {
  profile: profileSchema,
  organization: organizationSchema,
  doctor: doctorSchema,
  patient: patientSchema,
  appointment: appointmentSchema,
  medicalRecord: medicalRecordSchema,
  prescription: prescriptionSchema,
  labOrder: labOrderSchema,
  notification: notificationSchema,
  payment: paymentSchema,
  symptomCheck: symptomCheckRequestSchema,
  createAppointment: createAppointmentRequestSchema,
  updateProfile: updateProfileRequestSchema,
  createPrescription: createPrescriptionRequestSchema,
  createLabOrder: createLabOrderRequestSchema,
}
