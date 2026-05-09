import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { headers } from 'next/headers'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-04-22.dahlia',
})

const relevantEvents = [
  'checkout.session.completed',
  'invoice.payment_succeeded',
  'invoice.payment_failed',
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'customer.subscription.paused',
  'customer.subscription.resumed',
]

export async function POST(request: Request) {
  const body = await request.text()
  const headersList = await headers()
  const signature = headersList.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe signature' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error: any) {
    console.error('Webhook signature verification failed:', error.message)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  // Initialize Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  try {
    if (relevantEvents.includes(event.type)) {
      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object as Stripe.Checkout.Session
          await handleCheckoutSessionCompleted(session, supabase)
          break
        }

        case 'invoice.payment_succeeded': {
          const invoice = event.data.object as Stripe.Invoice
          await handleInvoicePaymentSucceeded(invoice, supabase)
          break
        }

        case 'invoice.payment_failed': {
          const invoice = event.data.object as Stripe.Invoice
          await handleInvoicePaymentFailed(invoice, supabase)
          break
        }

        case 'customer.subscription.created': {
          const subscription = event.data.object as Stripe.Subscription
          await handleSubscriptionCreated(subscription, supabase)
          break
        }

        case 'customer.subscription.updated': {
          const subscription = event.data.object as Stripe.Subscription
          await handleSubscriptionUpdated(subscription, supabase)
          break
        }

        case 'customer.subscription.deleted': {
          const subscription = event.data.object as Stripe.Subscription
          await handleSubscriptionDeleted(subscription, supabase)
          break
        }

        case 'customer.subscription.paused': {
          const subscription = event.data.object as Stripe.Subscription
          await handleSubscriptionPaused(subscription, supabase)
          break
        }

        case 'customer.subscription.resumed': {
          const subscription = event.data.object as Stripe.Subscription
          await handleSubscriptionResumed(subscription, supabase)
          break
        }
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Error processing webhook:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session, supabase: any) {
  const organizationId = session.metadata?.organization_id
  const customerId = session.customer as string

  if (!organizationId) {
    console.error('No organization_id in session metadata')
    return
  }

  // Update organization with customer ID if not already set
  await supabase
    .from('organizations')
    .update({
      stripe_customer_id: customerId,
      metadata: {
        checkout_session_id: session.id,
        payment_status: session.payment_status,
      },
    })
    .eq('id', organizationId)

  console.log(`Checkout session completed for organization: ${organizationId}`)
}

async function handleInvoicePaymentSucceeded(invoice: any, supabase: any) {
  const customerId = invoice.customer as string
  const subscriptionId = invoice.subscription as string

  if (!customerId || !subscriptionId) {
    console.error('Missing customer or subscription ID in invoice')
    return
  }

  // Find organization by customer ID
  const { data: organization } = await supabase
    .from('organizations')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single()

  if (!organization) {
    console.error(`No organization found for customer: ${customerId}`)
    return
  }

  // Update organization subscription status
  await supabase
    .from('organizations')
    .update({
      subscription_status: 'active',
      stripe_subscription_id: subscriptionId,
      metadata: {
        last_payment_date: new Date().toISOString(),
        last_invoice_id: invoice.id,
      },
    })
    .eq('id', organization.id)

  console.log(`Payment succeeded for organization: ${organization.id}`)
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice, supabase: any) {
  const customerId = invoice.customer as string

  if (!customerId) {
    console.error('Missing customer ID in invoice')
    return
  }

  // Find organization by customer ID
  const { data: organization } = await supabase
    .from('organizations')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single()

  if (!organization) {
    console.error(`No organization found for customer: ${customerId}`)
    return
  }

  // Update organization subscription status
  await supabase
    .from('organizations')
    .update({
      subscription_status: 'past_due',
      metadata: {
        last_payment_failed_date: new Date().toISOString(),
        failed_invoice_id: invoice.id,
      },
    })
    .eq('id', organization.id)

  console.log(`Payment failed for organization: ${organization.id}`)
}

async function handleSubscriptionCreated(subscription: any, supabase: any) {
  const customerId = subscription.customer as string
  const organizationId = subscription.metadata?.organization_id
  const planId = subscription.metadata?.plan_id

  if (!organizationId && !customerId) {
    console.error('Missing organization_id or customer_id in subscription metadata')
    return
  }

  let targetOrganizationId = organizationId

  // If no organization_id in metadata, find by customer ID
  if (!targetOrganizationId && customerId) {
    const { data: organization } = await supabase
      .from('organizations')
      .select('id')
      .eq('stripe_customer_id', customerId)
      .single()

    if (organization) {
      targetOrganizationId = organization.id
    }
  }

  if (!targetOrganizationId) {
    console.error('Could not determine organization for subscription')
    return
  }

  // Update organization with subscription details
  await supabase
    .from('organizations')
    .update({
      stripe_subscription_id: subscription.id,
      subscription_plan: planId || 'unknown',
      subscription_status: subscription.status,
      metadata: {
        subscription_created_at: subscription.created,
        current_period_start: subscription.current_period_start,
        current_period_end: subscription.current_period_end,
      },
    })
    .eq('id', targetOrganizationId)

  console.log(`Subscription created for organization: ${targetOrganizationId}`)
}

async function handleSubscriptionUpdated(subscription: any, supabase: any) {
  const customerId = subscription.customer as string

  if (!customerId) {
    console.error('Missing customer ID in subscription')
    return
  }

  // Find organization by customer ID
  const { data: organization } = await supabase
    .from('organizations')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single()

  if (!organization) {
    console.error(`No organization found for customer: ${customerId}`)
    return
  }

  // Update organization subscription status
  await supabase
    .from('organizations')
    .update({
      subscription_status: subscription.status,
      metadata: {
        subscription_updated_at: subscription.updated,
        current_period_start: subscription.current_period_start,
        current_period_end: subscription.current_period_end,
        cancel_at_period_end: subscription.cancel_at_period_end,
      },
    })
    .eq('id', organization.id)

  console.log(`Subscription updated for organization: ${organization.id}`)
}

async function handleSubscriptionDeleted(subscription: any, supabase: any) {
  const customerId = subscription.customer as string

  if (!customerId) {
    console.error('Missing customer ID in subscription')
    return
  }

  // Find organization by customer ID
  const { data: organization } = await supabase
    .from('organizations')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single()

  if (!organization) {
    console.error(`No organization found for customer: ${customerId}`)
    return
  }

  // Update organization subscription status
  await supabase
    .from('organizations')
    .update({
      subscription_status: 'canceled',
      subscription_plan: 'free',
      stripe_subscription_id: null,
      metadata: {
        subscription_deleted_at: subscription.deleted,
        subscription_canceled_reason: 'subscription_deleted',
      },
    })
    .eq('id', organization.id)

  console.log(`Subscription deleted for organization: ${organization.id}`)
}

async function handleSubscriptionPaused(subscription: Stripe.Subscription, supabase: any) {
  const customerId = subscription.customer as string

  if (!customerId) {
    console.error('Missing customer ID in subscription')
    return
  }

  // Find organization by customer ID
  const { data: organization } = await supabase
    .from('organizations')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single()

  if (!organization) {
    console.error(`No organization found for customer: ${customerId}`)
    return
  }

  // Update organization subscription status
  await supabase
    .from('organizations')
    .update({
      subscription_status: 'paused',
      metadata: {
        subscription_paused_at: new Date().toISOString(),
      },
    })
    .eq('id', organization.id)

  console.log(`Subscription paused for organization: ${organization.id}`)
}

async function handleSubscriptionResumed(subscription: Stripe.Subscription, supabase: any) {
  const customerId = subscription.customer as string

  if (!customerId) {
    console.error('Missing customer ID in subscription')
    return
  }

  // Find organization by customer ID
  const { data: organization } = await supabase
    .from('organizations')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single()

  if (!organization) {
    console.error(`No organization found for customer: ${customerId}`)
    return
  }

  // Update organization subscription status
  await supabase
    .from('organizations')
    .update({
      subscription_status: 'active',
      metadata: {
        subscription_resumed_at: new Date().toISOString(),
      },
    })
    .eq('id', organization.id)

  console.log(`Subscription resumed for organization: ${organization.id}`)
}
