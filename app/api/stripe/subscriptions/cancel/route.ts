import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { z } from 'zod'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-05-27.dahlia',
})

const cancelSubscriptionSchema = z.object({
  immediate: z.boolean().default(false),
  reason: z.string().optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = cancelSubscriptionSchema.parse(body)

    // Initialize Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    // Get user session
    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user profile with organization
    const { data: profile } = await supabase
      .from('profiles')
      .select(`
        organization_id,
        organizations (
          stripe_customer_id,
          stripe_subscription_id,
          subscription_plan,
          subscription_status
        )
      `)
      .eq('id', session.user.id)
      .single()

    const typedProfile = profile as any
    const organization = Array.isArray(typedProfile?.organizations)
      ? typedProfile.organizations[0]
      : typedProfile?.organizations

    if (!organization) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    if (!organization.stripe_subscription_id) {
      return NextResponse.json({ error: 'No active subscription found' }, { status: 400 })
    }

    // Retrieve subscription from Stripe
    const subscription = await stripe.subscriptions.retrieve(organization.stripe_subscription_id) as any

    if (subscription.status === 'canceled') {
      return NextResponse.json({ error: 'Subscription already canceled' }, { status: 400 })
    }

    let canceledSubscription: any

    if (validatedData.immediate) {
      // Cancel immediately
      canceledSubscription = await stripe.subscriptions.cancel(organization.stripe_subscription_id, {
        cancellation_details: {
          comment: validatedData.reason || 'Customer requested immediate cancellation',
        },
      })
    } else {
      // Cancel at period end
      canceledSubscription = await stripe.subscriptions.update(organization.stripe_subscription_id, {
        cancel_at_period_end: true,
        cancellation_details: {
          comment: validatedData.reason || 'Customer requested cancellation at period end',
        },
      })
    }

    // Update organization subscription status
    await supabase
      .from('organizations')
      .update({
        subscription_status: canceledSubscription.status,
        metadata: {
          ...organization.metadata,
          cancellation_reason: validatedData.reason,
          canceled_at: new Date().toISOString(),
          cancel_at_period_end: canceledSubscription.cancel_at_period_end,
        },
      })
      .eq('id', typedProfile.organization_id)

    return NextResponse.json({
      subscription: {
        id: canceledSubscription.id,
        status: canceledSubscription.status,
        cancel_at_period_end: canceledSubscription.cancel_at_period_end,
        current_period_end: canceledSubscription.current_period_end,
      },
      message: validatedData.immediate 
        ? 'Subscription canceled immediately' 
        : 'Subscription will be canceled at the end of the billing period',
    })

  } catch (error) {
    console.error('Error canceling subscription:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
