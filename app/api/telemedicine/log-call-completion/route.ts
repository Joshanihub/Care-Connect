import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

const logCompletionSchema = z.object({
  appointmentId: z.string().uuid(),
  duration: z.number().min(0),
  participants: z.number().min(0),
  endTime: z.string(),
  callQuality: z.enum(['excellent', 'good', 'fair', 'poor', 'unknown']).optional(),
  issues: z.array(z.string()).optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = logCompletionSchema.parse(body)

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: 'Supabase service credentials are not configured' }, { status: 503 })
    }

    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

    // Get appointment details
    const { data: appointment, error: appointmentError } = await supabase
      .from('appointments')
      .select('id, doctor_id, patient_id, organization_id, scheduled_at, metadata')
      .eq('id', validatedData.appointmentId)
      .single()

    if (appointmentError || !appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 })
    }

    // Create call completion record
    const { data: callRecord, error: callError } = await supabase
      .from('telemedicine_call_logs')
      .insert({
        appointment_id: validatedData.appointmentId,
        doctor_id: appointment.doctor_id,
        patient_id: appointment.patient_id,
        start_time: appointment.scheduled_at,
        end_time: validatedData.endTime,
        duration_seconds: validatedData.duration,
        participant_count: validatedData.participants,
        call_quality: validatedData.callQuality || 'unknown',
        technical_issues: validatedData.issues || [],
        recording_url: appointment.metadata?.recording_url || null,
        status: 'completed',
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (callError) {
      return NextResponse.json({ error: callError.message }, { status: 500 })
    }

    // Update appointment status
    await supabase
      .from('appointments')
      .update({
        status: 'completed',
        completed_at: validatedData.endTime,
        metadata: {
          ...appointment.metadata,
          call_duration: validatedData.duration,
          call_quality: validatedData.callQuality,
          call_log_id: callRecord.id,
        },
        updated_at: new Date().toISOString(),
      })
      .eq('id', validatedData.appointmentId)

    // Log for compliance
    await supabase.from('audit_logs').insert({
      user_id: appointment.doctor_id,
      action: 'telemedicine_call_completed',
      resource_type: 'telemedicine_call_logs',
      resource_id: callRecord.id,
      new_data: {
        appointment_id: validatedData.appointmentId,
        organization_id: appointment.organization_id,
        duration: validatedData.duration,
        participants: validatedData.participants,
        quality: validatedData.callQuality,
      },
    })

    // Generate analytics data
    const analyticsData = {
      appointment_id: validatedData.appointmentId,
      doctor_id: appointment.doctor_id,
      patient_id: appointment.patient_id,
      organization_id: appointment.organization_id,
      date: new Date(appointment.scheduled_at).toISOString().split('T')[0],
      duration: validatedData.duration,
      quality: validatedData.callQuality,
      participant_count: validatedData.participants,
      completion_rate: 100, // Completed successfully
    }

    // Store analytics (could be sent to analytics service)
    await supabase.from('telemedicine_analytics').insert(analyticsData)

    // Send completion notifications
    const notifications = []

    // Patient notification
    notifications.push({
      type: 'patient_completion',
      recipient_id: appointment.patient_id,
      message: 'Your telemedicine consultation has been completed',
      metadata: {
        duration: validatedData.duration,
        doctor_id: appointment.doctor_id,
      },
    })

    // Doctor notification
    notifications.push({
      type: 'doctor_completion',
      recipient_id: appointment.doctor_id,
      message: 'Telemedicine consultation completed successfully',
      metadata: {
        duration: validatedData.duration,
        patient_id: appointment.patient_id,
      },
    })

    // Store notifications
    if (notifications.length > 0) {
      await supabase.from('notifications').insert(
        notifications.map(n => ({
          ...n,
          created_at: new Date().toISOString(),
          read: false,
        }))
      )
    }

    return NextResponse.json({
      success: true,
      call_log: {
        id: callRecord.id,
        duration: validatedData.duration,
        participants: validatedData.participants,
        quality: validatedData.callQuality,
        completed_at: validatedData.endTime,
      },
      analytics: analyticsData,
      notifications_sent: notifications.length,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request data', details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Internal server error' }, { status: 500 })
  }
}
