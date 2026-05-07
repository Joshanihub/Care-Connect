import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const labTestSchema = z.object({
  name: z.string().min(1),
  code: z.string().optional(),
  description: z.string().optional(),
})

const labOrderSchema = z.object({
  patient_id: z.string().uuid(),
  doctor_id: z.string().uuid(),
  appointment_id: z.string().uuid().optional(),
  tests: z.array(labTestSchema).min(1),
  priority: z.enum(['low', 'normal', 'urgent', 'emergency']).default('normal'),
  notes: z.string().optional(),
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

    let query = supabase
      .from('lab_orders')
      .select(`
        *,
        patient:patients(id, medical_record_number),
        doctor:doctors(id, license_number, specializations),
        appointment:appointments(id, scheduled_at)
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

    const { data, error } = await query.order('ordered_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ lab_orders: data })
  } catch (error) {
    console.error('Lab orders GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = labOrderSchema.parse(body)

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data, error } = await supabase
      .from('lab_orders')
      .insert({
        ...validatedData,
        status: 'ordered',
        results: {},
        ordered_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Create notification for patient
    await supabase
      .from('notifications')
      .insert({
        user_id: validatedData.patient_id,
        type: 'lab_ordered',
        title: 'Lab Tests Ordered',
        body: `Your doctor has ordered ${validatedData.tests.length} lab test(s)`,
        data: { lab_order_id: data.id },
        channel: 'in_app',
      })

    return NextResponse.json({ lab_order: data }, { status: 201 })
  } catch (error) {
    console.error('Lab orders POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
