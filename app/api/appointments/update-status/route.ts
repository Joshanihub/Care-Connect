import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

const updateStatusSchema = z.object({
  appointmentId: z.string().uuid(),
  status: z.enum(['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show']),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = updateStatusSchema.parse(body)

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: 'Supabase service credentials are not configured' }, { status: 503 })
    }

    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

    // Update appointment status
    const { data: appointment, error: updateError } = await supabase
      .from('appointments')
      .update({
        status: validatedData.status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', validatedData.appointmentId)
      .select()
      .single()

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    // Log the status change
    await supabase.from('audit_logs').insert({
      user_id: appointment.patient_id, // This would ideally come from the authenticated user
      action: 'appointment_status_updated',
      resource_type: 'appointments',
      resource_id: validatedData.appointmentId,
      new_data: {
        status: validatedData.status,
        organization_id: appointment.organization_id,
      },
    })

    return NextResponse.json({
      success: true,
      appointment: {
        id: appointment.id,
        status: appointment.status,
        updated_at: appointment.updated_at,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request data', details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Internal server error' }, { status: 500 })
  }
}
