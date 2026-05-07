import { loadStripe } from '@stripe/stripe-js'
import type { Stripe } from '@stripe/stripe-js'

export const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

export interface CreateCheckoutSessionParams {
  priceId: string
  successUrl: string
  cancelUrl: string
  metadata?: Record<string, string>
}

export async function createCheckoutSession(params: CreateCheckoutSessionParams) {
  try {
    const response = await fetch('/api/stripe/create-checkout-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    })

    if (!response.ok) {
      throw new Error('Failed to create checkout session')
    }

    const { sessionId } = await response.json()
    return sessionId
  } catch (error) {
    console.error('Error creating checkout session:', error)
    throw error
  }
}

export async function redirectToCheckout(sessionId: string) {
  const stripe = await stripePromise
  if (!stripe) {
    throw new Error('Stripe failed to load')
  }

  const { error } = await (stripe as any).redirectToCheckout({ sessionId })
  if (error) {
    throw error
  }
}

export interface CreatePaymentIntentParams {
  amount: number
  currency?: string
  appointmentId?: string
  metadata?: Record<string, string>
}

export async function createPaymentIntent(params: CreatePaymentIntentParams) {
  try {
    const response = await fetch('/api/stripe/create-payment-intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: params.amount,
        currency: params.currency || 'usd',
        appointmentId: params.appointmentId,
        metadata: params.metadata,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to create payment intent')
    }

    const { clientSecret } = await response.json()
    return clientSecret
  } catch (error) {
    console.error('Error creating payment intent:', error)
    throw error
  }
}

export interface SubscriptionPlan {
  id: string
  name: string
  price: number
  interval: 'month' | 'year'
  features: string[]
  priceId: string
}

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    interval: 'month',
    features: [
      'Up to 1 doctor',
      'Up to 50 patients',
      '100 appointments/month',
      'Basic scheduling',
      'Email notifications'
    ],
    priceId: ''
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 29,
    interval: 'month',
    features: [
      'Up to 5 doctors',
      'Up to 500 patients',
      '1,000 appointments/month',
      'Telemedicine',
      'AI symptom checker',
      'SMS notifications',
      'Basic analytics'
    ],
    priceId: 'price_starter_monthly'
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 99,
    interval: 'month',
    features: [
      'Up to 20 doctors',
      'Up to 5,000 patients',
      'Unlimited appointments',
      'AI clinical decision support',
      'Lab & pharmacy integration',
      'Custom branding',
      'Priority support',
      'API access'
    ],
    priceId: 'price_professional_monthly'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 299,
    interval: 'month',
    features: [
      'Unlimited doctors',
      'Unlimited patients',
      'Unlimited appointments',
      'Dedicated infrastructure',
      'Custom integrations',
      'SLA guarantee',
      'Onboarding team',
      'HIPAA BAA',
      'Advanced analytics'
    ],
    priceId: 'price_enterprise_monthly'
  }
]

export function getPlanPrice(planId: string, interval: 'month' | 'year' = 'month'): number {
  const plan = subscriptionPlans.find(p => p.id === planId)
  if (!plan) return 0
  
  if (interval === 'year') {
    return Math.round(plan.price * 12 * 0.8) // 20% discount for yearly
  }
  
  return plan.price
}
