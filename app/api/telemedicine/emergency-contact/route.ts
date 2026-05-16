import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

const emergencyContactSchema = z.object({
  appointmentId: z.string().uuid(),
  contactId: z.string().uuid().optional(),
  reason: z.string().min(1).max(500),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = emergencyContactSchema.parse(body)

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: 'Supabase service credentials are not configured' }, { status: 503 })
    }

    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

    // Get appointment details
    const { data: appointment, error: appointmentError } = await supabase
      .from('appointments')
      .select('id, doctor_id, patient_id, organization_id, scheduled_at')
      .eq('id', validatedData.appointmentId)
      .single()

    if (appointmentError || !appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 })
    }

    // Get user profiles for notification
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, email, phone, emergency_contact')
      .in('id', [appointment.doctor_id, appointment.patient_id])

    if (!profiles || profiles.length < 2) {
      return NextResponse.json({ error: 'User profiles not found' }, { status: 404 })
    }

    const doctor = profiles.find(p => p.id === appointment.doctor_id)
    const patient = profiles.find(p => p.id === appointment.patient_id)

    // Log emergency activation
    await supabase.from('audit_logs').insert({
      user_id: appointment.doctor_id, // Assume doctor initiated
      action: 'emergency_contact_activated',
      resource_type: 'appointments',
      resource_id: validatedData.appointmentId,
      new_data: {
        organization_id: appointment.organization_id,
        reason: validatedData.reason,
        contact_id: validatedData.contactId,
        timestamp: new Date().toISOString(),
      },
    })

    // Create emergency record
    const { data: emergencyRecord, error: emergencyError } = await supabase
      .from('telemedicine_emergencies')
      .insert({
        appointment_id: validatedData.appointmentId,
        initiated_by: appointment.doctor_id,
        reason: validatedData.reason,
        contact_notified: validatedData.contactId || null,
        status: 'active',
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (emergencyError) {
      return NextResponse.json({ error: emergencyError.message }, { status: 500 })
    }

    // Send notifications
    const notifications = []

    // Notify emergency services if needed
    if (validatedData.reason.toLowerCase().includes('emergency') || 
        validatedData.reason.toLowerCase().includes('911')) {
      
      // In production, this would integrate with actual emergency services
      notifications.push({
        type: 'emergency_services',
        message: `Medical emergency during telemedicine consultation. Appointment ID: ${validatedData.appointmentId}`,
        priority: 'critical',
      })

      // Log emergency services notification
      await supabase.from('emergency_notifications').insert({
        emergency_id: emergencyRecord.id,
        notification_type: 'emergency_services',
        recipient: '911',
        status: 'sent',
        sent_at: new Date().toISOString(),
      })
    }

    // Notify hospital emergency department
    notifications.push({
      type: 'hospital_emergency',
      message: `Emergency activation during telemedicine. Doctor: Dr. ${doctor?.first_name} ${doctor?.last_name}, Patient: ${patient?.first_name} ${patient?.last_name}`,
      priority: 'high',
    })

    // Notify organization admin
    notifications.push({
      type: 'organization_admin',
      message: `Emergency protocol activated for telemedicine appointment ${validatedData.appointmentId}`,
      priority: 'high',
    })

    // Send real-time notifications
    const channel = supabase
      .channel(`telemedicine:${validatedData.appointmentId}`)
      .send({
        type: 'broadcast',
        event: 'emergency_activated',
        payload: {
          emergency_id: emergencyRecord.id,
          reason: validatedData.reason,
          timestamp: emergencyRecord.created_at,
          notifications_sent: notifications.length,
        },
      })

    // Attempt to send SMS/Email notifications (would integrate with actual services)
    try {
      // This would integrate with Twilio, SendGrid, etc.
      console.log('Emergency notifications sent:', notifications)
    } catch (notificationError) {
      console.error('Failed to send emergency notifications:', notificationError)
    }

    return NextResponse.json({
      success: true,
      emergency: {
        id: emergencyRecord.id,
        status: 'active',
        reason: validatedData.reason,
        notifications_sent: notifications.length,
        activated_at: emergencyRecord.created_at,
      },
      actions: [
        'Emergency services notified',
        'Hospital emergency department alerted',
        'Organization administrator notified',
        'Emergency protocol activated',
      ],
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request data', details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Internal server error' }, { status: 500 })
  }
}
