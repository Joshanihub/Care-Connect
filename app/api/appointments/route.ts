import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { forbidden, hasOrgAccess, requireApiAuth } from '@/lib/api/auth'

const appointmentSchema = z.object({
  patient_id: z.string().uuid(),
  doctor_id: z.string().uuid(),
  appointment_type: z.enum(['in-person', 'telemedicine', 'home-visit']),
  scheduled_at: z.string().datetime(),
  duration_minutes: z.number().min(15).max(240).default(30),
  reason_for_visit: z.string().optional(),
  symptoms: z.array(z.string()).optional(),
  priority: z.enum(['low', 'normal', 'urgent', 'emergency']).default('normal'),
})

export async function GET(request: Request) {
  try {
    const auth = await requireApiAuth()
    if (auth.response) return auth.response
    const { supabase, profile, user } = auth.context

    const { searchParams } = new URL(request.url)
    let patientId = searchParams.get('patient_id')
    let doctorId = searchParams.get('doctor_id')
    const status = searchParams.get('status')
    const date = searchParams.get('date')

    let query = supabase
      .from('appointments')
      .select(`
        *,
        patient:patients(id, medical_record_number),
        doctor:doctors(id, license_number, specializations),
        profiles:profiles(id, first_name, last_name, role)
      `)

    if (profile.role === 'patient') {
      patientId = user.id
    } else if (profile.role === 'doctor') {
      doctorId = user.id
    } else if (profile.role !== 'superadmin') {
      query = query.eq('organization_id', profile.organization_id)
    }

    if (patientId) {
      query = query.eq('patient_id', patientId)
    }
    if (doctorId) {
      query = query.eq('doctor_id', doctorId)
    }
    if (status) {
      query = query.eq('status', status)
    }
    if (date) {
      const startOfDay = new Date(date)
      const endOfDay = new Date(date)
      endOfDay.setHours(23, 59, 59, 999)
      query = query.gte('scheduled_at', startOfDay.toISOString()).lte('scheduled_at', endOfDay.toISOString())
    }

    const { data, error } = await query.order('scheduled_at', { ascending: true })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ appointments: data })
  } catch (error) {
    console.error('Appointments GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth()
    if (auth.response) return auth.response
    const { supabase, profile, user } = auth.context

    const body = await request.json()
    const validatedData = appointmentSchema.parse(body)

    if (profile.role === 'patient' && validatedData.patient_id !== user.id) {
      return forbidden('Patients can only book appointments for themselves')
    }

    if (profile.role === 'doctor' && validatedData.doctor_id !== user.id) {
      return forbidden('Doctors can only create appointments assigned to themselves')
    }

    const { data: patient } = await supabase
      .from('patients')
      .select('id, organization_id')
      .eq('id', validatedData.patient_id)
      .single()

    const { data: doctor } = await supabase
      .from('doctors')
      .select('id, organization_id')
      .eq('id', validatedData.doctor_id)
      .single()

    if (!patient || !doctor || patient.organization_id !== doctor.organization_id || !hasOrgAccess(profile, patient.organization_id)) {
      return forbidden('Appointment is outside your organization')
    }

    // Generate queue number
    const { data: queueData } = await supabase
      .from('appointments')
      .select('queue_number')
      .eq('doctor_id', validatedData.doctor_id)
      .eq('status', 'pending')
      .order('queue_number', { ascending: false })
      .limit(1)

    const nextQueueNumber = (queueData?.[0]?.queue_number || 0) + 1

    const { data, error } = await supabase
      .from('appointments')
      .insert({
        ...validatedData,
        organization_id: patient.organization_id,
        queue_number: nextQueueNumber,
        status: 'pending',
        payment_status: 'pending',
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Create notification for doctor
    await supabase
      .from('notifications')
      .insert({
        user_id: validatedData.doctor_id,
        type: 'appointment_scheduled',
        title: 'New Appointment Scheduled',
        body: `You have a new appointment scheduled for ${new Date(validatedData.scheduled_at).toLocaleString()}`,
        data: { appointment_id: data.id },
        channel: 'in_app',
      })

    return NextResponse.json({ appointment: data }, { status: 201 })
  } catch (error) {
    console.error('Appointments POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
