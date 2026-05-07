// @ts-nocheck
'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Database } from '@/types/database'
import { useAuth } from '@/contexts/auth-context'

type Prescription = Database['public']['Tables']['prescriptions']['Row']
type PrescriptionInsert = Database['public']['Tables']['prescriptions']['Insert']
type PrescriptionUpdate = Database['public']['Tables']['prescriptions']['Update']

export function usePrescriptions(patientId?: string) {
  const { user, profile } = useAuth()
  const supabase = createClient()

  return useQuery({
    queryKey: ['prescriptions', patientId, user?.id, profile?.role],
    queryFn: async () => {
      let query = supabase
        .from('prescriptions')
        .select(`
          *,
          doctor:profiles!prescriptions_doctor_id_fkey(
            id,
            first_name,
            last_name,
            avatar_url,
            license_number
          ),
          patient:profiles!prescriptions_patient_id_fkey(
            id,
            first_name,
            last_name,
            date_of_birth
          ),
          appointment:appointments(
            id,
            scheduled_at,
            appointment_type
          )
        `)
        .order('created_at', { ascending: false })

      // Filter based on user role
      if (profile?.role === 'patient') {
        query = query.eq('patient_id', user?.id)
      } else if (patientId) {
        query = query.eq('patient_id', patientId)
      } else if (profile?.role === 'doctor') {
        query = query.eq('doctor_id', user?.id)
      } else if (profile?.role === 'pharmacist') {
        query = query.eq('pharmacy_id', user?.id)
      } else if (profile?.role === 'admin' || profile?.role === 'superadmin') {
        if (profile.organization_id) {
          query = query.eq('organization_id', profile.organization_id)
        }
      }

      const { data, error } = await query

      if (error) throw error
      return data as Prescription[]
    },
    enabled: !!user?.id && !!profile?.role,
  })
}

export function useCreatePrescription() {
  const { user, profile } = useAuth()
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async (prescriptionData: PrescriptionInsert) => {
      if (!user?.id || !profile?.role) throw new Error('User not authenticated')

      const insertData: PrescriptionInsert = {
        ...prescriptionData,
        doctor_id: profile.role === 'doctor' ? user.id : prescriptionData.doctor_id,
        status: 'active',
        refills_allowed: prescriptionData.refills_allowed || 0,
        refills_used: 0,
      }

      const { data, error } = await supabase
        .from('prescriptions')
        .insert(insertData)
        .select()
        .single()

      if (error) throw error
      return data as Prescription
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] })
    },
  })
}

export function useUpdatePrescription() {
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: PrescriptionUpdate }) => {
      const { data, error } = await supabase
        .from('prescriptions')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data as Prescription
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] })
    },
  })
}

export function useDispensePrescription() {
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async (prescriptionId: string) => {
      const { data, error } = await supabase
        .from('prescriptions')
        .update({
          status: 'dispensed',
          dispensed_at: new Date().toISOString(),
        })
        .eq('id', prescriptionId)
        .select()
        .single()

      if (error) throw error
      return data as Prescription
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] })
    },
  })
}

export function useRefillPrescription() {
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async (prescriptionId: string) => {
      // First get the prescription to check refills
      const { data: prescription, error: fetchError } = await supabase
        .from('prescriptions')
        .select('*')
        .eq('id', prescriptionId)
        .single()

      if (fetchError || !prescription) {
        throw new Error('Prescription not found')
      }

      if (prescription.refills_used >= prescription.refills_allowed) {
        throw new Error('No refills remaining')
      }

      const { data, error } = await supabase
        .from('prescriptions')
        .update({
          refills_used: prescription.refills_used + 1,
        })
        .eq('id', prescriptionId)
        .select()
        .single()

      if (error) throw error
      return data as Prescription
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] })
    },
  })
}

export function usePrescription(prescriptionId: string) {
  const supabase = createClient()

  return useQuery({
    queryKey: ['prescription', prescriptionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('prescriptions')
        .select(`
          *,
          doctor:profiles!prescriptions_doctor_id_fkey(
            id,
            first_name,
            last_name,
            avatar_url,
            license_number
          ),
          patient:profiles!prescriptions_patient_id_fkey(
            id,
            first_name,
            last_name,
            date_of_birth,
            phone
          ),
          appointment:appointments(
            id,
            scheduled_at,
            appointment_type,
            reason_for_visit
          )
        `)
        .eq('id', prescriptionId)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!prescriptionId,
  })
}

export function useActivePrescriptions() {
  const { user, profile } = useAuth()
  const supabase = createClient()

  return useQuery({
    queryKey: ['prescriptions', 'active', user?.id, profile?.role],
    queryFn: async () => {
      let query = supabase
        .from('prescriptions')
        .select(`
          *,
          doctor:profiles!prescriptions_doctor_id_fkey(
            id,
            first_name,
            last_name,
            avatar_url
          )
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false })

      // Filter based on user role
      if (profile?.role === 'patient') {
        query = query.eq('patient_id', user?.id)
      } else if (profile?.role === 'doctor') {
        query = query.eq('doctor_id', user?.id)
      }

      const { data, error } = await query

      if (error) throw error
      return data as Prescription[]
    },
    enabled: !!user?.id && !!profile?.role,
  })
}
