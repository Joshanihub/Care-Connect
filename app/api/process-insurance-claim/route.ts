import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  appointmentId: z.string().uuid(),
  payer: z.string().min(1),
  policyNumber: z.string().min(1),
})

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request data', details: parsed.error.errors }, { status: 400 })
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: 'Supabase service credentials are not configured' }, { status: 503 })
  }

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
  const claimId = `claim_${crypto.randomUUID()}`
  const { data: appointment, error: appointmentError } = await supabase
    .from('appointments')
    .update({
      insurance_claim_id: claimId,
      payment_status: 'insurance_pending',
      metadata: {
        insurance_claim: {
          payer: parsed.data.payer,
          policy_number: parsed.data.policyNumber,
          submitted_at: new Date().toISOString(),
        },
      },
      updated_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.appointmentId)
    .select('id, patient_id, organization_id')
    .single()

  if (appointmentError || !appointment) {
    return NextResponse.json({ error: appointmentError?.message ?? 'Appointment not found' }, { status: 404 })
  }

  await supabase.from('audit_logs').insert({
    user_id: appointment.patient_id,
    action: 'insurance_claim_submitted',
    resource_type: 'appointments',
    resource_id: appointment.id,
    new_data: {
      organization_id: appointment.organization_id,
      claim_id: claimId,
      payer: parsed.data.payer,
    },
  })

  return NextResponse.json({
    claimId,
    status: 'submitted',
  })
}
