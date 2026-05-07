import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const medicationSchema = z.object({
  name: z.string().min(1),
  dosage: z.string().min(1),
  frequency: z.string().min(1),
  duration: z.string().min(1),
  instructions: z.string().optional(),
})

const prescriptionSchema = z.object({
  patient_id: z.string().uuid(),
  doctor_id: z.string().uuid(),
  appointment_id: z.string().uuid().optional(),
  medications: z.array(medicationSchema).min(1),
  diagnosis: z.string().optional(),
  notes: z.string().optional(),
  refills_allowed: z.number().min(0).default(0),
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
      .from('prescriptions')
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

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ prescriptions: data })
  } catch (error) {
    console.error('Prescriptions GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = prescriptionSchema.parse(body)

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Calculate valid_until date (default 30 days from now)
    const validUntil = new Date()
    validUntil.setDate(validUntil.getDate() + 30)

    // Generate QR code (placeholder - in production, use a proper QR code library)
    const qrCode = `RX-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    const { data, error } = await supabase
      .from('prescriptions')
      .insert({
        ...validatedData,
        status: 'active',
        qr_code: qrCode,
        valid_until: validUntil.toISOString(),
        refills_used: 0,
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
        type: 'prescription_issued',
        title: 'New Prescription',
        body: `You have a new prescription from your doctor`,
        data: { prescription_id: data.id },
        channel: 'in_app',
      })

    return NextResponse.json({ prescription: data }, { status: 201 })
  } catch (error) {
    console.error('Prescriptions POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
