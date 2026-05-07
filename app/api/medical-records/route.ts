import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const medicalRecordSchema = z.object({
  patient_id: z.string().uuid(),
  doctor_id: z.string().uuid().optional(),
  appointment_id: z.string().uuid().optional(),
  record_type: z.enum(['consultation', 'lab_result', 'imaging', 'prescription', 'vaccination', 'surgery', 'referral']),
  title: z.string().min(1),
  description: z.string().optional(),
  findings: z.string().optional(),
  diagnosis: z.array(z.string()).optional(),
  icd_10_codes: z.array(z.string()).optional(),
  attachments: z.array(z.any()).optional(),
  is_confidential: z.boolean().default(false),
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
    const recordType = searchParams.get('record_type')

    let query = supabase
      .from('medical_records')
      .select(`
        *,
        patient:patients(id, medical_record_number),
        doctor:doctors(id, license_number, specializations),
        appointment:appointments(id, scheduled_at, appointment_type)
      `)

    if (patientId) {
      query = query.eq('patient_id', patientId)
    }
    if (doctorId) {
      query = query.eq('doctor_id', doctorId)
    }
    if (recordType) {
      query = query.eq('record_type', recordType)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ medical_records: data })
  } catch (error) {
    console.error('Medical records GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = medicalRecordSchema.parse(body)

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data, error } = await supabase
      .from('medical_records')
      .insert(validatedData)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Create notification for patient if not confidential
    if (!validatedData.is_confidential) {
      await supabase
        .from('notifications')
        .insert({
          user_id: validatedData.patient_id,
          type: 'medical_record_added',
          title: 'New Medical Record',
          body: `A new medical record has been added: ${validatedData.title}`,
          data: { record_id: data.id },
          channel: 'in_app',
        })
    }

    return NextResponse.json({ medical_record: data }, { status: 201 })
  } catch (error) {
    console.error('Medical records POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
