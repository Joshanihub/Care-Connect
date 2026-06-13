import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { z } from 'zod'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-05-27.dahlia',
})

const updateSubscriptionSchema = z.object({
  subscriptionId: z.string(),
  priceId: z.string(),
  prorationBehavior: z.enum(['create_prorations', 'none']).default('create_prorations'),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = updateSubscriptionSchema.parse(body)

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

    if (!profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 })
    }

    const organization = Array.isArray(profile.organizations) ? profile.organizations[0] : profile.organizations
    if (!organization) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    // Verify the subscription belongs to this organization
    if (organization.stripe_subscription_id !== validatedData.subscriptionId) {
      return NextResponse.json({ error: 'Subscription not found' }, { status: 404 })
    }

    // Retrieve the current subscription
    const subscription = await stripe.subscriptions.retrieve(validatedData.subscriptionId)

    // Update the subscription
    const updatedSubscription = await stripe.subscriptions.update(validatedData.subscriptionId, {
      items: [{
        id: subscription.items.data[0].id,
        price: validatedData.priceId,
      }],
      proration_behavior: validatedData.prorationBehavior,
      expand: ['latest_invoice.payment_intent'],
    })

    // Get the new plan details from price metadata
    const price = await stripe.prices.retrieve(validatedData.priceId)
    const newPlanId = price.metadata?.plan_id || 'unknown'

    // Update organization with new plan
    await supabase
      .from('organizations')
      .update({
        subscription_plan: newPlanId,
        subscription_status: updatedSubscription.status,
      })
      .eq('id', profile.organization_id)

    const updatedSub = updatedSubscription as any // Cast to any to access properties
    
    return NextResponse.json({
      subscription: {
        id: updatedSub.id,
        status: updatedSub.status,
        current_period_start: updatedSub.current_period_start,
        current_period_end: updatedSub.current_period_end,
        items: updatedSub.items?.data?.map((item: any) => ({
          price: item.price.id,
          product: item.price.product,
          quantity: item.quantity,
        })) || [],
      },
      plan: newPlanId,
      clientSecret: (updatedSub.latest_invoice as any)?.payment_intent?.client_secret,
    })

  } catch (error) {
    console.error('Error updating subscription:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
