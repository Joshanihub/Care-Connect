// @ts-nocheck
'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Database } from '@/types/database'
import { useAuth } from '@/contexts/auth-context'

type MedicalRecord = Database['public']['Tables']['medical_records']['Row']
type MedicalRecordInsert = Database['public']['Tables']['medical_records']['Insert']
type MedicalRecordUpdate = Database['public']['Tables']['medical_records']['Update']

export function useMedicalRecords(patientId?: string) {
  const { user, profile } = useAuth()
  const supabase = createClient()

  return useQuery({
    queryKey: ['medical-records', patientId, user?.id, profile?.role],
    queryFn: async () => {
      let query = supabase
        .from('medical_records')
        .select(`
          *,
          doctor:profiles!medical_records_doctor_id_fkey(
            id,
            first_name,
            last_name,
            avatar_url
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
      } else if (profile?.role === 'admin' || profile?.role === 'superadmin') {
        if (profile.organization_id) {
          query = query.eq('organization_id', profile.organization_id)
        }
      }

      const { data, error } = await query

      if (error) throw error
      return data as MedicalRecord[]
    },
    enabled: !!user?.id && !!profile?.role,
  })
}

export function useCreateMedicalRecord() {
  const { user, profile } = useAuth()
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async (recordData: MedicalRecordInsert) => {
      if (!user?.id || !profile?.role) throw new Error('User not authenticated')

      const insertData: MedicalRecordInsert = {
        ...recordData,
        doctor_id: profile.role === 'doctor' ? user.id : recordData.doctor_id,
      }

      const { data, error } = await supabase
        .from('medical_records')
        .insert(insertData)
        .select()
        .single()

      if (error) throw error
      return data as MedicalRecord
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medical-records'] })
    },
  })
}

export function useUpdateMedicalRecord() {
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: MedicalRecordUpdate }) => {
      const { data, error } = await supabase
        .from('medical_records')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data as MedicalRecord
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medical-records'] })
    },
  })
}

export function useDeleteMedicalRecord() {
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async (recordId: string) => {
      const { error } = await supabase
        .from('medical_records')
        .delete()
        .eq('id', recordId)

      if (error) throw error
      return recordId
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medical-records'] })
    },
  })
}

export function useMedicalRecord(recordId: string) {
  const supabase = createClient()

  return useQuery({
    queryKey: ['medical-record', recordId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('medical_records')
        .select(`
          *,
          doctor:profiles!medical_records_doctor_id_fkey(
            id,
            first_name,
            last_name,
            avatar_url,
            license_number
          ),
          patient:profiles!medical_records_patient_id_fkey(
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
        .eq('id', recordId)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!recordId,
  })
}

export function useVitalSigns(patientId?: string) {
  const { user, profile } = useAuth()
  const supabase = createClient()

  return useQuery({
    queryKey: ['vital-signs', patientId, user?.id, profile?.role],
    queryFn: async () => {
      let query = supabase
        .from('vital_signs')
        .select(`
          *,
          recorded_by:profiles!vital_signs_recorded_by_fkey(
            id,
            first_name,
            last_name,
            avatar_url
          ),
          appointment:appointments(
            id,
            scheduled_at,
            appointment_type
          )
        `)
        .order('recorded_at', { ascending: false })

      // Filter based on user role
      if (profile?.role === 'patient') {
        query = query.eq('patient_id', user?.id)
      } else if (patientId) {
        query = query.eq('patient_id', patientId)
      } else if (profile?.role === 'doctor') {
        query = query.eq('recorded_by', user?.id)
      }

      const { data, error } = await query

      if (error) throw error
      return data
    },
    enabled: !!user?.id && !!profile?.role,
  })
}

export function useCreateVitalSigns() {
  const { user, profile } = useAuth()
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async (vitalData: Omit<Database['public']['Tables']['vital_signs']['Insert'], 'recorded_by'>) => {
      if (!user?.id || !profile?.role) throw new Error('User not authenticated')

      const insertData = {
        ...vitalData,
        recorded_by: user.id,
      }

      const { data, error } = await supabase
        .from('vital_signs')
        .insert(insertData)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vital-signs'] })
    },
  })
}
