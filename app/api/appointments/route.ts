import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { z } from 'zod'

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
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { searchParams } = new URL(request.url)
    const patientId = searchParams.get('patient_id')
    const doctorId = searchParams.get('doctor_id')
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
    const body = await request.json()
    const validatedData = appointmentSchema.parse(body)

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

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
