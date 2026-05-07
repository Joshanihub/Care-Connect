// @ts-nocheck
'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { startOfDay, endOfDay, subDays, subMonths } from 'date-fns'

interface AnalyticsData {
  appointments: {
    total: number
    completed: number
    cancelled: number
    upcoming: number
    today: number
    thisWeek: number
    thisMonth: number
    byType: Record<string, number>
    byStatus: Record<string, number>
    revenue: number
  }
  patients: {
    total: number
    new: number
    active: number
    byAge: Record<string, number>
    byGender: Record<string, number>
  }
  doctors: {
    total: number
    active: number
    appointmentsPerDoctor: Array<{ doctor: string; count: number }>
    topPerformers: Array<{ doctor: string; appointments: number; rating: number }>
  }
  revenue: {
    total: number
    thisMonth: number
    lastMonth: number
    bySource: Record<string, number>
    bySubscription: Record<string, number>
    growth: number
  }
  prescriptions: {
    total: number
    thisMonth: number
    refills: number
    topMedications: Array<{ name: string; count: number }>
  }
  labOrders: {
    total: number
    pending: number
    completed: number
    averageTurnaround: number
    byType: Record<string, number>
  }
}

export function useAnalytics(dateRange: 'day' | 'week' | 'month' | 'year' = 'month') {
  const { user, profile } = useAuth()
  const supabase = createClient()

  return useQuery({
    queryKey: ['analytics', dateRange, user?.id, profile?.role, profile?.organization_id],
    queryFn: async (): Promise<AnalyticsData> => {
      if (!user?.id || !profile?.role) {
        throw new Error('User not authenticated')
      }

      const now = new Date()
      let startDate: Date
      switch (dateRange) {
        case 'day':
          startDate = startOfDay(now)
          break
        case 'week':
          startDate = startOfDay(subDays(now, 7))
          break
        case 'month':
          startDate = startOfDay(subDays(now, 30))
          break
        case 'year':
          startDate = startOfDay(subMonths(now, 12))
          break
      }

      const endDate = endOfDay(now)
      const orgFilter = profile.organization_id ? { organization_id: profile.organization_id } : {}

      // Get appointments data
      const { data: appointments } = await supabase
        .from('appointments')
        .select('*')
        .match(orgFilter)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())

      const { data: allAppointments } = await supabase
        .from('appointments')
        .select('*')
        .match(orgFilter)

      // Get patients data
      const { data: patients } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'patient')
        .match(orgFilter)

      // Get doctors data
      const { data: doctors } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'doctor')
        .match(orgFilter)

      // Get payments data
      const { data: payments } = await supabase
        .from('payments')
        .select('*')
        .match(orgFilter)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())

      // Get prescriptions data
      const { data: prescriptions } = await supabase
        .from('prescriptions')
        .select('*')
        .match(orgFilter)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())

      // Get lab orders data
      const { data: labOrders } = await supabase
        .from('lab_orders')
        .select('*')
        .match(orgFilter)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())

      // Process analytics data
      const analytics: AnalyticsData = {
        appointments: {
          total: appointments?.length || 0,
          completed: appointments?.filter(a => a.status === 'completed').length || 0,
          cancelled: appointments?.filter(a => a.status === 'cancelled').length || 0,
          upcoming: appointments?.filter(a => ['pending', 'confirmed'].includes(a.status)).length || 0,
          today: appointments?.filter(a => {
            const appointmentDate = new Date(a.scheduled_at)
            return appointmentDate >= startOfDay(now) && appointmentDate <= endOfDay(now)
          }).length || 0,
          thisWeek: appointments?.filter(a => {
            const appointmentDate = new Date(a.scheduled_at)
            const weekStart = startOfDay(subDays(now, now.getDay()))
            const weekEnd = endOfDay(subDays(now, 6 - now.getDay()))
            return appointmentDate >= weekStart && appointmentDate <= weekEnd
          }).length || 0,
          thisMonth: appointments?.filter(a => {
            const appointmentDate = new Date(a.scheduled_at)
            return appointmentDate >= startOfDay(subDays(now, 30)) && appointmentDate <= endOfDay(now)
          }).length || 0,
          byType: appointments?.reduce((acc, a) => {
            acc[a.appointment_type] = (acc[a.appointment_type] || 0) + 1
            return acc
          }, {} as Record<string, number>) || {},
          byStatus: appointments?.reduce((acc, a) => {
            acc[a.status] = (acc[a.status] || 0) + 1
            return acc
          }, {} as Record<string, number>) || {},
          revenue: payments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0,
        },
        patients: {
          total: patients?.length || 0,
          new: patients?.filter(p => {
            const createdDate = new Date(p.created_at)
            return createdDate >= startDate && createdDate <= endDate
          }).length || 0,
          active: patients?.filter(p => {
            const lastAppointment = allAppointments?.find(a => a.patient_id === p.id)
            if (!lastAppointment) return false
            const lastDate = new Date(lastAppointment.created_at)
            return lastDate >= subDays(now, 90)
          }).length || 0,
          byAge: patients?.reduce((acc, p) => {
            if (!p.date_of_birth) return acc
            const age = Math.floor((now.getTime() - new Date(p.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
            const ageGroup = age < 18 ? '0-17' : age < 30 ? '18-29' : age < 50 ? '30-49' : age < 65 ? '50-64' : '65+'
            acc[ageGroup] = (acc[ageGroup] || 0) + 1
            return acc
          }, {} as Record<string, number>) || {},
          byGender: patients?.reduce((acc, p) => {
            acc[p.gender || 'unknown'] = (acc[p.gender || 'unknown'] || 0) + 1
            return acc
          }, {} as Record<string, number>) || {},
        },
        doctors: {
          total: doctors?.length || 0,
          active: doctors?.filter(d => {
            const doctorAppointments = allAppointments?.filter(a => a.doctor_id === d.id)
            const lastAppointment = doctorAppointments?.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
            if (!lastAppointment) return false
            return new Date(lastAppointment.created_at) >= subDays(now, 30)
          }).length || 0,
          appointmentsPerDoctor: doctors?.map(d => ({
            doctor: `${d.first_name} ${d.last_name}`,
            count: allAppointments?.filter(a => a.doctor_id === d.id).length || 0,
          })) || [],
          topPerformers: doctors?.map(d => ({
            doctor: `${d.first_name} ${d.last_name}`,
            appointments: allAppointments?.filter(a => a.doctor_id === d.id).length || 0,
            rating: 0,
          })).sort((a, b) => b.appointments - a.appointments).slice(0, 5) || [],
        },
        revenue: {
          total: payments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0,
          thisMonth: payments?.filter(p => {
            const paymentDate = new Date(p.created_at)
            return paymentDate >= startOfDay(subDays(now, 30)) && paymentDate <= endOfDay(now)
          }).reduce((sum, p) => sum + (p.amount || 0), 0) || 0,
          lastMonth: payments?.filter(p => {
            const paymentDate = new Date(p.created_at)
            return paymentDate >= startOfDay(subDays(now, 60)) && paymentDate <= startOfDay(subDays(now, 30))
          }).reduce((sum, p) => sum + (p.amount || 0), 0) || 0,
          bySource: payments?.reduce((acc, p) => {
            acc[p.payment_method || 'unknown'] = (acc[p.payment_method || 'unknown'] || 0) + (p.amount || 0)
            return acc
          }, {} as Record<string, number>) || {},
          bySubscription: {},
          growth: payments?.length ? 0 : 0,
        },
        prescriptions: {
          total: prescriptions?.length || 0,
          thisMonth: prescriptions?.filter(p => {
            const prescriptionDate = new Date(p.created_at)
            return prescriptionDate >= startOfDay(subDays(now, 30)) && prescriptionDate <= endOfDay(now)
          }).length || 0,
          refills: prescriptions?.filter(p => p.refills_used > 0).length || 0,
          topMedications: prescriptions?.reduce((acc: any[], p) => {
            if (p.medications && Array.isArray(p.medications)) {
              p.medications.forEach((med: any) => {
                if (med.name) {
                  const existing = acc.find(item => item.name === med.name)
                  if (existing) {
                    existing.count += 1
                  } else {
                    acc.push({ name: med.name, count: 1 })
                  }
                }
              })
            }
            return acc
          }, []).sort((a, b) => b.count - a.count).slice(0, 10) || [],
        },
        labOrders: {
          total: labOrders?.length || 0,
          pending: labOrders?.filter(o => ['ordered', 'sample_collected', 'processing'].includes(o.status)).length || 0,
          completed: labOrders?.filter(o => o.status === 'completed').length || 0,
          averageTurnaround: calculateAverageTurnaround(labOrders ?? []),
          byType: labOrders?.reduce((acc, o) => {
            if (o.tests && Array.isArray(o.tests)) {
              o.tests.forEach((test: any) => {
                acc[test.test_type] = (acc[test.test_type] || 0) + 1
              })
            }
            return acc
          }, {} as Record<string, number>) || {},
        },
      }

      return analytics
    },
    enabled: !!user?.id && !!profile?.role,
  })
}

export function useRealTimeMetrics() {
  const { user, profile } = useAuth()
  const supabase = createClient()

  return useQuery({
    queryKey: ['realtime-metrics', user?.id, profile?.organization_id],
    queryFn: async () => {
      const now = new Date()
      const todayStart = startOfDay(now)
      const todayEnd = endOfDay(now)

      const orgFilter = profile?.organization_id ? { organization_id: profile.organization_id } : {}

      // Get today's appointments
      const { data: todayAppointments } = await supabase
        .from('appointments')
        .select('*')
        .match(orgFilter)
        .gte('scheduled_at', todayStart.toISOString())
        .lte('scheduled_at', todayEnd.toISOString())

      // Get active users (simplified)
      const { data: activeProfiles } = await supabase
        .from('profiles')
        .select('role, updated_at')
        .match(orgFilter)
        .gte('updated_at', subDays(now, 7).toISOString())

      // Get pending lab orders
      const { data: pendingLabOrders } = await supabase
        .from('lab_orders')
        .select('*')
        .match(orgFilter)
        .in('status', ['ordered', 'sample_collected', 'processing'])

      return {
        todayAppointments: todayAppointments?.length || 0,
        activeUsers: activeProfiles?.length || 0,
        pendingLabOrders: pendingLabOrders?.length || 0,
        systemHealth: todayAppointments && pendingLabOrders ? 'healthy' : 'unknown',
      }
    },
    refetchInterval: 30000, // Refresh every 30 seconds
    enabled: !!user?.id && !!profile?.role,
  })
}

function calculateAverageTurnaround(labOrders: Array<{ ordered_at?: string | null; completed_at?: string | null }>) {
  const completed = labOrders.filter((order) => order.ordered_at && order.completed_at)
  if (completed.length === 0) return 0
  const totalHours = completed.reduce((sum, order) => {
    return sum + (new Date(order.completed_at!).getTime() - new Date(order.ordered_at!).getTime()) / 36e5
  }, 0)
  return Math.round(totalHours / completed.length)
}
