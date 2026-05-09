import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { subscriptionPlans } from '@/lib/stripe/products'

export interface SubscriptionLimits {
  doctors: number
  patients: number
  appointments: number
}

export interface OrganizationSubscription {
  id: string
  name: string
  subscription_plan: string
  subscription_status: string
  limits: SubscriptionLimits
}

export async function getOrganizationSubscription(organizationId: string): Promise<OrganizationSubscription | null> {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: organization, error } = await supabase
      .from('organizations')
      .select('id, name, subscription_plan, subscription_status')
      .eq('id', organizationId)
      .single()

    if (error || !organization) {
      return null
    }

    const plan = subscriptionPlans.find(p => p.id === organization.subscription_plan)
    if (!plan) {
      return null
    }

    return {
      id: organization.id,
      name: organization.name,
      subscription_plan: organization.subscription_plan,
      subscription_status: organization.subscription_status,
      limits: plan.limits,
    }
  } catch (error) {
    console.error('Error fetching organization subscription:', error)
    return null
  }
}

export async function checkSubscriptionLimits(
  organizationId: string,
  limitType: keyof SubscriptionLimits
): Promise<{ allowed: boolean; current: number; limit: number; plan: string }> {
  const subscription = await getOrganizationSubscription(organizationId)
  
  if (!subscription) {
    return {
      allowed: false,
      current: 0,
      limit: 0,
      plan: 'unknown'
    }
  }

  // Free plans have basic limits
  const limit = subscription.limits[limitType]
  
  // If limit is -1, it's unlimited
  if (limit === -1) {
    return {
      allowed: true,
      current: -1,
      limit: -1,
      plan: subscription.subscription_plan
    }
  }

  let current = 0
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  try {
    switch (limitType) {
      case 'doctors':
        const { count: doctorCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('organization_id', organizationId)
          .eq('role', 'doctor')
        current = doctorCount || 0
        break

      case 'patients':
        const { count: patientCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('organization_id', organizationId)
          .eq('role', 'patient')
        current = patientCount || 0
        break

      case 'appointments':
        // Get current month's appointments
        const now = new Date()
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        
        const { count: appointmentCount } = await supabase
          .from('appointments')
          .select('*', { count: 'exact', head: true })
          .eq('organization_id', organizationId)
          .gte('created_at', startOfMonth.toISOString())
          .lte('created_at', endOfMonth.toISOString())
        current = appointmentCount || 0
        break
    }
  } catch (error) {
    console.error(`Error checking ${limitType} limit:`, error)
  }

  return {
    allowed: current < limit,
    current,
    limit,
    plan: subscription.subscription_plan
  }
}

export function requireSubscription(requiredPlan: string = 'starter') {
  return async (request: any, context: any) => {
    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )

      // Get user from session
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        )
      }

      // Get user profile with organization
      const { data: profile } = await supabase
        .from('profiles')
        .select('organization_id, role')
        .eq('id', session.user.id)
        .single()

      if (!profile) {
        return NextResponse.json(
          { error: 'User profile not found' },
          { status: 404 }
        )
      }

      // Super admins can access everything
      if (profile.role === 'superadmin') {
        return null // Allow access
      }

      if (!profile.organization_id) {
        return NextResponse.json(
          { error: 'Organization membership required' },
          { status: 403 }
        )
      }

      const subscription = await getOrganizationSubscription(profile.organization_id)
      
      if (!subscription) {
        return NextResponse.json(
          { error: 'Subscription not found' },
          { status: 403 }
        )
      }

      // Check if subscription is active
      if (subscription.subscription_status !== 'active') {
        return NextResponse.json(
          { 
            error: 'Subscription not active',
            status: subscription.subscription_status,
            plan: subscription.subscription_plan
          },
          { status: 403 }
        )
      }

      // Check plan hierarchy
      const planHierarchy = {
        'free': 0,
        'starter': 1,
        'professional': 2,
        'enterprise': 3
      }

      const currentLevel = planHierarchy[subscription.subscription_plan as keyof typeof planHierarchy] || 0
      const requiredLevel = planHierarchy[requiredPlan as keyof typeof planHierarchy] || 0

      if (currentLevel < requiredLevel) {
        return NextResponse.json(
          { 
            error: 'Plan upgrade required',
            currentPlan: subscription.subscription_plan,
            requiredPlan,
            message: `This feature requires a ${requiredPlan} plan or higher`
          },
          { status: 403 }
        )
      }

      // Add subscription info to request context
      request.subscription = subscription

      return null // Allow access
    } catch (error) {
      console.error('Subscription check error:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}

export function checkFeatureAccess(feature: string, organizationId: string): boolean {
  const featureAccess = {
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

  // This would need to be implemented with actual subscription data
  // For now, return true for all features
  return true
}
