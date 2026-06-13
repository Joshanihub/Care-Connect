import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-05-27.dahlia',
})

export async function POST(request: Request) {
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
          stripe_customer_id
        )
      `)
      .eq('id', session.user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 })
    }

    const organization = Array.isArray(profile.organizations) ? profile.organizations[0] : profile.organizations
    let customerId = organization?.stripe_customer_id

    // Create customer if doesn't exist
    if (!customerId) {
      try {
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
      } catch (error) {
        console.error('Error creating customer:', error)
        return NextResponse.json({ error: 'Failed to create customer' }, { status: 500 })
      }
    }

    // Get the request body for return URL
    const body = await request.json()
    const { returnUrl } = body

    if (!returnUrl) {
      return NextResponse.json({ error: 'Return URL is required' }, { status: 400 })
    }

    // Create customer portal session
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    })

    return NextResponse.json({ url: portalSession.url })

  } catch (error) {
    console.error('Error creating customer portal session:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
