import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

const sendMessageSchema = z.object({
  appointmentId: z.string().uuid(),
  message: z.string().min(1).max(1000),
  senderId: z.string().uuid(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = sendMessageSchema.parse(body)

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: 'Supabase service credentials are not configured' }, { status: 503 })
    }

    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

    // Verify appointment exists and user is participant
    const { data: appointment, error: appointmentError } = await supabase
      .from('appointments')
      .select('id, doctor_id, patient_id, organization_id')
      .eq('id', validatedData.appointmentId)
      .single()

    if (appointmentError || !appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 })
    }

    // Verify sender is either doctor or patient
    if (validatedData.senderId !== appointment.doctor_id && validatedData.senderId !== appointment.patient_id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Store message in database
    const { data: message, error: messageError } = await supabase
      .from('telemedicine_messages')
      .insert({
        appointment_id: validatedData.appointmentId,
        sender_id: validatedData.senderId,
        message: validatedData.message,
        message_type: 'text',
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (messageError) {
      return NextResponse.json({ error: messageError.message }, { status: 500 })
    }

    // Send real-time notification via Supabase Realtime
    const channel = supabase
      .channel(`telemedicine:${validatedData.appointmentId}`)
      .send({
        type: 'broadcast',
        event: 'new_message',
        payload: {
          id: message.id,
          sender_id: validatedData.senderId,
          message: validatedData.message,
          message_type: 'text',
          created_at: message.created_at,
        },
      })

    // Log message for compliance
    await supabase.from('audit_logs').insert({
      user_id: validatedData.senderId,
      action: 'telemedicine_message_sent',
      resource_type: 'telemedicine_messages',
      resource_id: message.id,
      new_data: {
        appointment_id: validatedData.appointmentId,
        organization_id: appointment.organization_id,
        message_length: validatedData.message.length,
      },
    })

    return NextResponse.json({
      success: true,
      message: {
        id: message.id,
        sender_id: validatedData.senderId,
        message: validatedData.message,
        created_at: message.created_at,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request data', details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Internal server error' }, { status: 500 })
  }
}
