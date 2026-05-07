// @ts-nocheck
'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Database } from '@/types/database'
import { useAuth } from '@/contexts/auth-context'

type Appointment = Database['public']['Tables']['appointments']['Row']
type AppointmentInsert = Database['public']['Tables']['appointments']['Insert']
type AppointmentUpdate = Database['public']['Tables']['appointments']['Update']

export function useAppointments() {
  const { user, profile } = useAuth()
  const supabase = createClient()

  return useQuery({
    queryKey: ['appointments', user?.id, profile?.role],
    queryFn: async () => {
      if (!user?.id || !profile?.role) return []

      let query = supabase
        .from('appointments')
        .select(`
          *,
          patient:profiles!appointments_patient_id_fkey(
            id,
            first_name,
            last_name,
            avatar_url
          ),
          doctor:profiles!appointments_doctor_id_fkey(
            id,
            first_name,
            last_name,
            avatar_url
          )
        `)
        .order('scheduled_at', { ascending: true })

      // Filter based on user role
      if (profile.role === 'patient') {
        query = query.eq('patient_id', user.id)
      } else if (profile.role === 'doctor') {
        query = query.eq('doctor_id', user.id)
      } else if (profile.role === 'admin' || profile.role === 'superadmin') {
        // Admins can see all appointments for their organization
        if (profile.organization_id) {
          query = query.eq('organization_id', profile.organization_id)
        }
      }

      const { data, error } = await query

      if (error) throw error
      return data as Appointment[]
    },
    enabled: !!user?.id && !!profile?.role,
  })
}

export function useCreateAppointment() {
  const { user, profile } = useAuth()
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async (appointmentData: Omit<AppointmentInsert, 'organization_id'>) => {
      if (!user?.id || !profile?.role) throw new Error('User not authenticated')

      const insertData: AppointmentInsert = {
        ...appointmentData,
        patient_id: profile.role === 'patient' ? user.id : appointmentData.patient_id,
        organization_id: profile.organization_id,
      }

      const { data, error } = await supabase
        .from('appointments')
        .insert(insertData)
        .select()
        .single()

      if (error) throw error
      return data as Appointment
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
  })
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: AppointmentUpdate }) => {
      const { data, error } = await supabase
        .from('appointments')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data as Appointment
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
  })
}

export function useCancelAppointment() {
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async (appointmentId: string) => {
      const { data, error } = await supabase
        .from('appointments')
        .update({
          status: 'cancelled',
          cancellation_reason: 'Cancelled by user',
        })
        .eq('id', appointmentId)
        .select()
        .single()

      if (error) throw error
      return data as Appointment
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
  })
}

export function useTodayAppointments() {
  const { user, profile } = useAuth()
  const supabase = createClient()

  const today = new Date().toISOString().split('T')[0]

  return useQuery({
    queryKey: ['appointments', 'today', user?.id, profile?.role],
    queryFn: async () => {
      if (!user?.id || !profile?.role) return []

      let query = supabase
        .from('appointments')
        .select(`
          *,
          patient:profiles!appointments_patient_id_fkey(
            id,
            first_name,
            last_name,
            avatar_url
          ),
          doctor:profiles!appointments_doctor_id_fkey(
            id,
            first_name,
            last_name,
            avatar_url
          )
        `)
        .gte('scheduled_at', `${today}T00:00:00Z`)
        .lt('scheduled_at', `${today}T23:59:59Z`)
        .order('scheduled_at', { ascending: true })

      // Filter based on user role
      if (profile.role === 'patient') {
        query = query.eq('patient_id', user.id)
      } else if (profile.role === 'doctor') {
        query = query.eq('doctor_id', user.id)
      } else if (profile.role === 'admin' || profile.role === 'superadmin') {
        if (profile.organization_id) {
          query = query.eq('organization_id', profile.organization_id)
        }
      }

      const { data, error } = await query

      if (error) throw error
      return data as Appointment[]
    },
    enabled: !!user?.id && !!profile?.role,
  })
}
