import Stripe from 'stripe'

export interface StripeProduct {
  id: string
  name: string
  description: string
  prices: StripePrice[]
  metadata: Record<string, string>
}

export interface StripePrice {
  id: string
  product_id: string
  unit_amount: number
  currency: string
  recurring: {
    interval: 'month' | 'year'
    interval_count: number
  }
  metadata: Record<string, string>
  nickname?: string
}

export interface SubscriptionPlan {
  id: string
  name: string
  description: string
  prices: {
    monthly: {
      amount: number
      priceId: string
    }
    yearly: {
      amount: number
      priceId: string
    }
  }
  features: string[]
  limits: {
    doctors: number
    patients: number
    appointments: number
  }
  tier: 'free' | 'starter' | 'professional' | 'enterprise'
}

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    description: 'Perfect for getting started with basic features',
    prices: {
      monthly: { amount: 0, priceId: '' },
      yearly: { amount: 0, priceId: '' }
    },
    features: [
      'Up to 1 doctor',
      'Up to 50 patients',
      '100 appointments/month',
      'Basic scheduling',
      'Email notifications'
    ],
    limits: {
      doctors: 1,
      patients: 50,
      appointments: 100
    },
    tier: 'free'
  },
  {
    id: 'starter',
    name: 'Starter',
    description: 'Perfect for small clinics and individual practices',
    prices: {
      monthly: { amount: 29, priceId: 'prod_UU4BQUnnwkcF57' },
      yearly: { amount: 278, priceId: 'prod_UU467llyBOXrAw' }
    },
    features: [
      'Up to 5 doctors',
      'Up to 500 patients',
      '1,000 appointments/month',
      'Telemedicine',
      'AI symptom checker',
      'SMS notifications',
      'Basic analytics'
    ],
    limits: {
      doctors: 5,
      patients: 500,
      appointments: 1000
    },
    tier: 'starter'
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Ideal for growing healthcare practices',
    prices: {
      monthly: { amount: 99, priceId: 'prod_UU4C4thwlaFTij' },
      yearly: { amount: 950, priceId: 'prod_UU4HMfzOV2c7LQ' }
    },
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
    limits: {
      doctors: 20,
      patients: 5000,
      appointments: -1 // Unlimited
    },
    tier: 'professional'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Complete solution for large healthcare organizations',
    prices: {
      monthly: { amount: 299, priceId: 'prod_UU4IRMmp21zuPJ' },
      yearly: { amount: 2870, priceId: 'prod_UU4KHEk39FlAxn' }
    },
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
    limits: {
      doctors: -1, // Unlimited
      patients: -1, // Unlimited
      appointments: -1 // Unlimited
    },
    tier: 'enterprise'
  }
]

export function getPlanById(planId: string): SubscriptionPlan | undefined {
  return subscriptionPlans.find(plan => plan.id === planId)
}

export function getPlanByPriceId(priceId: string): SubscriptionPlan | undefined {
  return subscriptionPlans.find(plan => 
    plan.prices.monthly.priceId === priceId || 
    plan.prices.yearly.priceId === priceId
  )
}

export function formatPrice(amount: number, currency: string = 'USD'): string {
  // For whole dollar amounts, don't show .00
  if (amount % 1 === 0) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }
  // For amounts with cents, show them normally
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(amount)
}

export function getMonthlyEquivalent(amount: number, interval: 'month' | 'year'): number {
  return interval === 'year' ? Math.round(amount / 12) : amount
}

export function calculateSavings(monthlyPrice: number, yearlyPrice: number): number {
  const yearlyMonthlyTotal = monthlyPrice * 12
  return Math.round(((yearlyMonthlyTotal - yearlyPrice) / yearlyMonthlyTotal) * 100)
}
