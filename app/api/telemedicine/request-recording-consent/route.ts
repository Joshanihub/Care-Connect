import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

const requestConsentSchema = z.object({
  appointmentId: z.string().uuid(),
  patientId: z.string().uuid(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = requestConsentSchema.parse(body)

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: 'Supabase service credentials are not configured' }, { status: 503 })
    }

    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

    // Verify appointment exists and patient matches
    const { data: appointment, error: appointmentError } = await supabase
      .from('appointments')
      .select('id, doctor_id, patient_id, organization_id')
      .eq('id', validatedData.appointmentId)
      .eq('patient_id', validatedData.patientId)
      .single()

    if (appointmentError || !appointment) {
      return NextResponse.json({ error: 'Appointment not found or unauthorized' }, { status: 404 })
    }

    // Create consent request record
    const { data: consentRequest, error: consentError } = await supabase
      .from('recording_consent_requests')
      .insert({
        appointment_id: validatedData.appointmentId,
        patient_id: validatedData.patientId,
        doctor_id: appointment.doctor_id,
        status: 'pending',
        requested_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
      })
      .select()
      .single()

    if (consentError) {
      return NextResponse.json({ error: consentError.message }, { status: 500 })
    }

    // Log consent request
    await supabase.from('audit_logs').insert({
      user_id: appointment.doctor_id,
      action: 'recording_consent_requested',
      resource_type: 'recording_consent_requests',
      resource_id: consentRequest.id,
      new_data: {
        appointment_id: validatedData.appointmentId,
        organization_id: appointment.organization_id,
        patient_id: validatedData.patientId,
      },
    })

    // Send real-time notification to patient
    const channel = supabase
      .channel(`telemedicine:${validatedData.appointmentId}`)
      .send({
        type: 'broadcast',
        event: 'recording_consent_requested',
        payload: {
          consent_request_id: consentRequest.id,
          appointment_id: validatedData.appointmentId,
          doctor_id: appointment.doctor_id,
          requested_at: consentRequest.requested_at,
          expires_at: consentRequest.expires_at,
        },
      })

    // Create notification for patient
    await supabase.from('notifications').insert({
      recipient_id: validatedData.patientId,
      type: 'recording_consent_request',
      title: 'Recording Consent Request',
      message: 'Doctor has requested consent to record this telemedicine session for medical documentation.',
      metadata: {
        consent_request_id: consentRequest.id,
        appointment_id: validatedData.appointmentId,
        expires_at: consentRequest.expires_at,
      },
      read: false,
      created_at: new Date().toISOString(),
    })

    return NextResponse.json({
      success: true,
      consent_request: {
        id: consentRequest.id,
        status: 'pending',
        requested_at: consentRequest.requested_at,
        expires_at: consentRequest.expires_at,
      },
      message: 'Recording consent request sent to patient',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request data', details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Internal server error' }, { status: 500 })
  }
}
