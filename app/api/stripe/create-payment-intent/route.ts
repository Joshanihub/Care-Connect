import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { z } from 'zod'

const paymentIntentSchema = z.object({
  amount: z.number().min(100), // Minimum $1.00 in cents
  currency: z.string().default('usd'),
  appointmentId: z.string().optional(),
  metadata: z.record(z.string()).optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = paymentIntentSchema.parse(body)

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

    // Get user session
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: validatedData.amount,
      currency: validatedData.currency,
      metadata: {
        ...validatedData.metadata,
        user_id: session.user.id,
        appointment_id: validatedData.appointmentId || '',
      },
      automatic_payment_methods: {
        enabled: true,
        allow_redirects: 'never',
      },
    })

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
    })
  } catch (error) {
    console.error('Error creating payment intent:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
