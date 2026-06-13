'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { subscriptionPlans, getPlanById } from '@/lib/stripe/products'
import { OrganizationSubscription } from '@/lib/middleware/subscription-check'

interface SubscriptionLimits {
  doctors: number
  patients: number
  appointments: number
}

interface UsageStats {
  doctors: number
  patients: number
  appointments: number
}

interface SubscriptionData {
  subscription: OrganizationSubscription | null
  usage: UsageStats
  canUpgrade: boolean
  limits: SubscriptionLimits
  isLoading: boolean
  error: string | null
}

export function useSubscription() {
  const { user, profile } = useAuth()
  const supabase = createClient()
  
  const [data, setData] = useState<SubscriptionData>({
    subscription: null,
    usage: { doctors: 0, patients: 0, appointments: 0 },
    canUpgrade: false,
    limits: { doctors: 1, patients: 50, appointments: 100 },
    isLoading: true,
    error: null,
  })

  const fetchSubscriptionData = useCallback(async () => {
    if (!user || !profile?.organization_id) {
      setData(prev => ({ ...prev, isLoading: false }))
      return
    }

    try {
      // Fetch organization subscription
      const { data: organization, error: orgError } = await supabase
        .from('organizations')
        .select('id, name, subscription_plan, subscription_status')
        .eq('id', profile.organization_id)
        .single()

      if (orgError) throw orgError

      const plan = getPlanById(organization.subscription_plan)
      if (!plan) throw new Error('Invalid subscription plan')

      const subscription: OrganizationSubscription = {
        id: organization.id,
        name: organization.name ?? 'Organization',
        subscription_plan: organization.subscription_plan ?? 'free',
        subscription_status: organization.subscription_status ?? 'inactive',
        limits: plan.limits,
      }

      // Fetch usage statistics
      const [doctorsResult, patientsResult, appointmentsResult] = await Promise.all([
        // Count doctors
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('organization_id', profile.organization_id)
          .eq('role', 'doctor'),
        
        // Count patients
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('organization_id', profile.organization_id)
          .eq('role', 'patient'),
        
        // Count current month's appointments
        (() => {
          const now = new Date()
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
          const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
          
          return supabase
            .from('appointments')
            .select('*', { count: 'exact', head: true })
            .eq('organization_id', profile.organization_id)
            .gte('created_at', startOfMonth.toISOString())
            .lte('created_at', endOfMonth.toISOString())
        })(),
      ])

      const usage: UsageStats = {
        doctors: doctorsResult.count || 0,
        patients: patientsResult.count || 0,
        appointments: appointmentsResult.count || 0,
      }

      // Determine if user can upgrade
      const planHierarchy = ['free', 'starter', 'professional', 'enterprise']
      const currentIndex = planHierarchy.indexOf(subscription.subscription_plan)
      const canUpgrade = currentIndex < planHierarchy.length - 1

      setData({
        subscription,
        usage,
        canUpgrade,
        limits: plan.limits,
        isLoading: false,
        error: null,
      })
    } catch (error) {
      console.error('Error fetching subscription data:', error)
      setData(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch subscription data',
      }))
    }
  }, [user, profile?.organization_id, supabase])

  useEffect(() => {
    fetchSubscriptionData()
  }, [fetchSubscriptionData])

  const checkLimit = useCallback((limitType: keyof SubscriptionLimits): boolean => {
    if (!data.subscription) return false
    
    const limit = data.limits[limitType]
    const current = data.usage[limitType]
    
    // Unlimited
    if (limit === -1) return true
    
    return current < limit
  }, [data.subscription, data.limits, data.usage])

  const getUsagePercentage = useCallback((limitType: keyof SubscriptionLimits): number => {
    if (!data.subscription) return 0
    
    const limit = data.limits[limitType]
    const current = data.usage[limitType]
    
    // Unlimited
    if (limit === -1) return 0
    
    return Math.min((current / limit) * 100, 100)
  }, [data.subscription, data.limits, data.usage])

  const hasFeature = useCallback((feature: string): boolean => {
    if (!data.subscription) return false
    
    const featureAccess: Record<string, string[]> = {
      'free': ['basic_scheduling', 'email_notifications'],
      'starter': [
        'basic_scheduling', 
        'email_notifications', 
        'telemedicine', 
        'ai_symptom_checker', 
        'sms_notifications', 
        'basic_analytics'
      ],
      'professional': [
        'basic_scheduling', 
        'email_notifications', 
        'telemedicine', 
        'ai_symptom_checker', 
        'sms_notifications', 
        'basic_analytics',
        'ai_clinical_support',
        'lab_integration',
        'pharmacy_integration',
        'custom_branding',
        'priority_support',
        'api_access'
      ],
      'enterprise': [
        'basic_scheduling', 
        'email_notifications', 
        'telemedicine', 
        'ai_symptom_checker', 
        'sms_notifications', 
        'basic_analytics',
        'ai_clinical_support',
        'lab_integration',
        'pharmacy_integration',
        'custom_branding',
        'priority_support',
        'api_access',
        'dedicated_infrastructure',
        'custom_integrations',
        'sla_guarantee',
        'hipaa_baa',
        'advanced_analytics'
      ]
    }

    return featureAccess[data.subscription.subscription_plan]?.includes(feature) || false
  }, [data.subscription])

  const canAddDoctor = useCallback(() => checkLimit('doctors'), [checkLimit])
  const canAddPatient = useCallback(() => checkLimit('patients'), [checkLimit])
  const canCreateAppointment = useCallback(() => checkLimit('appointments'), [checkLimit])

  const refresh = useCallback(() => {
    setData(prev => ({ ...prev, isLoading: true }))
    fetchSubscriptionData()
  }, [fetchSubscriptionData])

  return {
    ...data,
    checkLimit,
    getUsagePercentage,
    hasFeature,
    canAddDoctor,
    canAddPatient,
    canCreateAppointment,
    refresh,
    plan: data.subscription ? getPlanById(data.subscription.subscription_plan) : null,
    isActive: data.subscription?.subscription_status === 'active',
  }
}
