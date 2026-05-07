// @ts-nocheck
'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Database } from '@/types/database'
import { useAuth } from '@/contexts/auth-context'

type LabOrder = Database['public']['Tables']['lab_orders']['Row']
type LabOrderInsert = Database['public']['Tables']['lab_orders']['Insert']
type LabOrderUpdate = Database['public']['Tables']['lab_orders']['Update']

export function useLabOrders(patientId?: string) {
  const { user, profile } = useAuth()
  const supabase = createClient()

  return useQuery({
    queryKey: ['lab-orders', patientId, user?.id, profile?.role],
    queryFn: async () => {
      let query = supabase
        .from('lab_orders')
        .select(`
          *,
          patient:profiles!lab_orders_patient_id_fkey(
            id,
            first_name,
            last_name,
            date_of_birth,
            phone
          ),
          doctor:profiles!lab_orders_doctor_id_fkey(
            id,
            first_name,
            last_name,
            avatar_url,
            license_number
          ),
          appointment:appointments(
            id,
            scheduled_at,
            appointment_type,
            reason_for_visit
          )
        `)
        .order('ordered_at', { ascending: false })

      // Filter based on user role
      if (profile?.role === 'patient') {
        query = query.eq('patient_id', user?.id)
      } else if (patientId) {
        query = query.eq('patient_id', patientId)
      } else if (profile?.role === 'doctor') {
        query = query.eq('doctor_id', user?.id)
      } else if (profile?.role === 'lab_technician') {
        query = query.eq('lab_id', user?.id)
      } else if (profile?.role === 'admin' || profile?.role === 'superadmin') {
        if (profile.organization_id) {
          query = query.eq('organization_id', profile.organization_id)
        }
      }

      const { data, error } = await query

      if (error) throw error
      return data as LabOrder[]
    },
    enabled: !!user?.id && !!profile?.role,
  })
}

export function useCreateLabOrder() {
  const { user, profile } = useAuth()
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async (orderData: LabOrderInsert) => {
      if (!user?.id || !profile?.role) throw new Error('User not authenticated')

      const insertData: LabOrderInsert = {
        ...orderData,
        doctor_id: profile.role === 'doctor' ? user.id : orderData.doctor_id,
        ordered_at: new Date().toISOString(),
        status: 'ordered',
        priority: orderData.priority || 'normal',
      }

      const { data, error } = await supabase
        .from('lab_orders')
        .insert(insertData)
        .select()
        .single()

      if (error) throw error
      return data as LabOrder
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lab-orders'] })
    },
  })
}

export function useUpdateLabOrder() {
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: LabOrderUpdate }) => {
      const { data, error } = await supabase
        .from('lab_orders')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data as LabOrder
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lab-orders'] })
    },
  })
}

export function useUpdateLabOrderStatus() {
  const queryClient = useQueryClient()
  const supabase = createClient()

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: LabOrder['status'] }) => {
      const { data, error } = await supabase
        .from('lab_orders')
        .update({ status })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data as LabOrder
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lab-orders'] })
    },
  })
}

export function useLabOrder(orderId: string) {
  const supabase = createClient()

  return useQuery({
    queryKey: ['lab-order', orderId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lab_orders')
        .select(`
          *,
          patient:profiles!lab_orders_patient_id_fkey(
            id,
            first_name,
            last_name,
            date_of_birth,
            phone,
            emergency_contact
          ),
          doctor:profiles!lab_orders_doctor_id_fkey(
            id,
            first_name,
            last_name,
            avatar_url,
            license_number
          ),
          appointment:appointments(
            id,
            scheduled_at,
            appointment_type,
            reason_for_visit
          )
        `)
        .eq('id', orderId)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!orderId,
  })
}

export function useLabOrderStatusUpdates(orderId: string) {
  const supabase = createClient()

  return useQuery({
    queryKey: ['lab-order-status', orderId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lab_orders')
        .select('status, completed_at')
        .eq('id', orderId)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!orderId,
  })
}

export function usePendingLabOrders() {
  const { user, profile } = useAuth()
  const supabase = createClient()

  return useQuery({
    queryKey: ['lab-orders', 'pending', user?.id, profile?.role],
    queryFn: async () => {
      let query = supabase
        .from('lab_orders')
        .select(`
          *,
          patient:profiles!lab_orders_patient_id_fkey(
            id,
            first_name,
            last_name
          ),
          doctor:profiles!lab_orders_doctor_id_fkey(
            id,
            first_name,
            last_name
          )
        `)
        .in('status', ['ordered', 'sample_collected', 'processing'])
        .order('ordered_at', { ascending: true })

      // Filter based on user role
      if (profile?.role === 'patient') {
        query = query.eq('patient_id', user?.id)
      } else if (profile?.role === 'doctor') {
        query = query.eq('doctor_id', user?.id)
      } else if (profile?.role === 'lab_technician') {
        query = query.eq('lab_id', user?.id)
      }

      const { data, error } = await query

      if (error) throw error
      return data as LabOrder[]
    },
    enabled: !!user?.id && !!profile?.role,
  })
}

const labTestTypes = [
  { value: 'blood_count', label: 'Blood Count' },
  { value: 'comprehensive_metabolic_panel', label: 'Comprehensive Metabolic Panel' },
  { value: 'lipid_panel', label: 'Lipid Panel' },
  { value: 'liver_function', label: 'Liver Function' },
  { value: 'kidney_function', label: 'kidney Function' },
  { value: 'thyroid_panel', label: 'Thyroid Panel' },
  { value: 'hba1c', label: 'HbA1c' },
  { value: 'urinalysis', label: 'Urinalysis' },
  { value: 'blood_culture', label: 'Blood Culture' },
  { value: 'xray', label: 'X-Ray' },
  { value: 'ct_scan', label: 'CT Scan' },
  { value: 'mri', label: 'MRI' },
  { value: 'ecg', label: 'ECG' },
  { value: 'stress_test', label: 'Stress Test' },
  { value: 'allergy_panel', label: 'Allergy Panel' },
  { value: 'genetic_testing', label: 'Genetic Testing' },
]

const priorityLevels = [
  { value: 'routine', label: 'Routine' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'stat', label: 'Stat' },
  { value: 'critical', label: 'Critical' },
]

export { labTestTypes, priorityLevels }
