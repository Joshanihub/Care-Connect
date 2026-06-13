import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { z } from 'zod'
import { getPlanByPriceId } from '@/lib/stripe/products'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-05-27.dahlia',
})

const createSubscriptionSchema = z.object({
  priceId: z.string(),
  paymentMethodId: z.string().optional(),
  customerId: z.string().optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = createSubscriptionSchema.parse(body)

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

    // Get plan details
    const plan = getPlanByPriceId(validatedData.priceId)
    if (!plan) {
      return NextResponse.json({ error: 'Invalid price ID' }, { status: 400 })
    }

    let customerId = organization.stripe_customer_id

    // Create customer if doesn't exist
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: session.user.email!,
        name: `${session.user.user_metadata?.first_name || ''} ${session.user.user_metadata?.last_name || ''}`.trim() || undefined,
        metadata: {
          organization_id: profile.organization_id,
          user_id: session.user.id,
        },
      })

      customerId = customer.id

      // Update organization with customer ID
      await supabase
        .from('organizations')
        .update({ stripe_customer_id: customerId })
        .eq('id', profile.organization_id)
    }

    // Create subscription
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: validatedData.priceId }],
      payment_behavior: 'default_incomplete',
      payment_settings: {
        save_default_payment_method: 'on_subscription',
      },
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        organization_id: profile.organization_id,
        plan_id: plan.id,
      },
    })

    // Update organization with subscription info
    await supabase
      .from('organizations')
      .update({
        stripe_subscription_id: subscription.id,
        subscription_plan: plan.id,
        subscription_status: subscription.status,
      })
      .eq('id', profile.organization_id)

    return NextResponse.json({
      subscriptionId: subscription.id,
      clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
    })

  } catch (error) {
    console.error('Error creating subscription:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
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

    let subscriptionData = null

    // Get subscription from Stripe if subscription ID exists
    if (organization.stripe_subscription_id) {
      try {
        const subscription = await stripe.subscriptions.retrieve(
          organization.stripe_subscription_id,
          {
            expand: ['latest_invoice', 'customer']
          }
        )

        const sub = subscription as any // Cast to any to access properties
        
        subscriptionData = {
          id: sub.id,
          status: sub.status,
          current_period_start: sub.current_period_start,
          current_period_end: sub.current_period_end,
          cancel_at_period_end: sub.cancel_at_period_end,
          items: sub.items?.data?.map((item: any) => ({
            price: item.price.id,
            product: item.price.product,
            quantity: item.quantity,
          })) || [],
          latest_invoice: sub.latest_invoice,
          customer: sub.customer,
        }
      } catch (stripeError) {
        console.error('Error fetching subscription from Stripe:', stripeError)
        // Continue with local data if Stripe fetch fails
      }
    }

    return NextResponse.json({
      subscription: subscriptionData,
      plan: organization.subscription_plan,
      status: organization.subscription_status,
      customerId: organization.stripe_customer_id,
    })

  } catch (error) {
    console.error('Error fetching subscription:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
