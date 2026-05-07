import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
  const payload = await req.text()
  const signature = req.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret)
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  console.log('Stripe webhook received:', event.type)

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        await handleCheckoutSessionCompleted(session)
        break
      }
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        await handleInvoicePaymentSucceeded(invoice)
        break
      }
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        await handleInvoicePaymentFailed(invoice)
        break
      }
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        await handleSubscriptionUpdated(subscription)
        break
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        await handleSubscriptionDeleted(subscription)
        break
      }
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent
        await handlePaymentIntentSucceeded(paymentIntent)
        break
      }
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent
        await handlePaymentIntentFailed(paymentIntent)
        break
      }
      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge
        await handleChargeRefunded(charge)
        break
      }
      case 'customer.created': {
        const customer = event.data.object as Stripe.Customer
        await handleCustomerCreated(customer)
        break
      }
      case 'customer.updated': {
        const customer = event.data.object as Stripe.Customer
        await handleCustomerUpdated(customer)
        break
      }
      case 'invoice.created': {
        const invoice = event.data.object as Stripe.Invoice
        await handleInvoiceCreated(invoice)
        break
      }
      case 'price.updated': {
        const price = event.data.object as Stripe.Price
        await handlePriceUpdated(price)
        break
      }
      case 'payment_method.attached': {
        const paymentMethod = event.data.object as Stripe.PaymentMethod
        await handlePaymentMethodAttached(paymentMethod)
        break
      }
      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (err: any) {
    console.error('Webhook handler error:', err)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    )
  }
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const organizationId = session.metadata?.organization_id
  const userId = session.metadata?.user_id

  if (!organizationId) return

  const { error } = await supabase
    .from('organizations')
    .update({
      stripe_customer_id: session.customer as string,
      stripe_subscription_id: session.subscription as string,
      subscription_status: 'active',
      updated_at: new Date().toISOString(),
    })
    .eq('id', organizationId)

  if (error) {
    console.error('Error updating organization after checkout:', error)
    throw error
  }
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string

  const { error } = await supabase
    .from('organizations')
    .update({
      subscription_status: 'active',
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_customer_id', customerId)

  if (error) {
    console.error('Error updating organization on invoice success:', error)
    throw error
  }
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string

  const { error } = await supabase
    .from('organizations')
    .update({
      subscription_status: 'past_due',
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_customer_id', customerId)

  if (error) {
    console.error('Error updating organization on invoice failure:', error)
    throw error
  }
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const { error } = await supabase
    .from('organizations')
    .update({
      subscription_status: subscription.status,
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscription.id)

  if (error) {
    console.error('Error updating subscription:', error)
    throw error
  }
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const { error } = await supabase
    .from('organizations')
    .update({
      subscription_plan: 'free',
      subscription_status: 'cancelled',
      stripe_subscription_id: null,
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscription.id)

  if (error) {
    console.error('Error cancelling subscription:', error)
    throw error
  }
}

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  const appointmentId = paymentIntent.metadata?.appointment_id

  if (!appointmentId) return

  let receiptUrl: string | null = null
  if (paymentIntent.latest_charge) {
    const charge = await stripe.charges.retrieve(paymentIntent.latest_charge as string)
    receiptUrl = charge.receipt_url
  }

  const { error: paymentError } = await supabase
    .from('payments')
    .update({
      status: 'succeeded',
      patient_paid: (paymentIntent.amount_received / 100),
      receipt_url: receiptUrl,
    })
    .eq('stripe_payment_intent_id', paymentIntent.id)

  const { error: appointmentError } = await supabase
    .from('appointments')
    .update({
      payment_status: 'paid',
    })
    .eq('id', appointmentId)

  if (paymentError || appointmentError) {
    console.error('Error updating payment/appointment:', paymentError, appointmentError)
    throw paymentError || appointmentError
  }
}

async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
  const { error } = await supabase
    .from('payments')
    .update({
      status: 'failed',
    })
    .eq('stripe_payment_intent_id', paymentIntent.id)

  if (error) {
    console.error('Error updating failed payment:', error)
    throw error
  }
}

async function handleChargeRefunded(charge: Stripe.Charge) {
  const { error } = await supabase
    .from('payments')
    .update({
      status: 'refunded',
      refunded_at: new Date().toISOString(),
    })
    .eq('stripe_payment_intent_id', charge.payment_intent as string)

  if (error) {
    console.error('Error updating refunded payment:', error)
    throw error
  }
}

async function handleCustomerCreated(customer: Stripe.Customer) {
  const organizationId = customer.metadata?.organization_id
  if (!organizationId) return

  const { error } = await supabase
    .from('organizations')
    .update({
      stripe_customer_id: customer.id,
      updated_at: new Date().toISOString(),
    })
    .eq('id', organizationId)

  if (error) {
    console.error('Error linking customer to organization:', error)
    throw error
  }
}

async function handleCustomerUpdated(customer: Stripe.Customer) {
  const { error } = await supabase
    .from('organizations')
    .update({
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_customer_id', customer.id)

  if (error) {
    console.error('Error updating organization from customer update:', error)
    throw error
  }
}

async function handleInvoiceCreated(invoice: Stripe.Invoice) {
  const organizationId = invoice.metadata?.organization_id
  const customerId = invoice.customer as string

  const { data: org } = await supabase
    .from('organizations')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single()

  if (!org?.id && !organizationId) return

  const { error } = await supabase
    .from('audit_logs')
    .insert({
      action: 'INVOICE_CREATED',
      resource_type: 'invoice',
      resource_id: organizationId || org?.id,
      new_data: {
        stripe_invoice_id: invoice.id,
        amount_due: invoice.amount_due,
        currency: invoice.currency,
        status: invoice.status,
      },
    })

  if (error) {
    console.error('Error logging invoice creation:', error)
    throw error
  }
}

async function handlePriceUpdated(price: Stripe.Price) {
  const { error } = await supabase
    .from('subscription_plans')
    .update({
      price_monthly: price.recurring?.interval === 'month' ? (price.unit_amount || 0) / 100 : undefined,
      price_yearly: price.recurring?.interval === 'year' ? (price.unit_amount || 0) / 100 : undefined,
      updated_at: new Date().toISOString(),
    })
    .or(`stripe_price_id_monthly.eq.${price.id},stripe_price_id_yearly.eq.${price.id}`)

  if (error) {
    console.error('Error updating subscription plan price:', error)
    throw error
  }
}

async function handlePaymentMethodAttached(paymentMethod: Stripe.PaymentMethod) {
  const customerId = paymentMethod.customer as string

  const { data: org } = await supabase
    .from('organizations')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single()

  if (!org?.id) return

  const { error } = await supabase
    .from('audit_logs')
    .insert({
      action: 'PAYMENT_METHOD_ATTACHED',
      resource_type: 'payment_method',
      resource_id: org.id,
      new_data: {
        payment_method_id: paymentMethod.id,
        type: paymentMethod.type,
      },
    })

  if (error) {
    console.error('Error logging payment method attachment:', error)
    throw error
  }
}
