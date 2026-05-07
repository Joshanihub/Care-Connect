import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

const createRoomSchema = z.object({
  appointmentId: z.string().uuid(),
  doctorId: z.string().uuid(),
  patientId: z.string().uuid(),
  enableRecording: z.boolean().default(false),
  enableScreenShare: z.boolean().default(true),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = createRoomSchema.parse(body)

    if (!process.env.DAILY_API_KEY) {
      return NextResponse.json({ error: 'DAILY_API_KEY is not configured' }, { status: 503 })
    }
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: 'Supabase service credentials are not configured' }, { status: 503 })
    }

    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
    const { data: appointment, error: appointmentError } = await supabase
      .from('appointments')
      .select('id, appointment_type, organization_id')
      .eq('id', validatedData.appointmentId)
      .eq('doctor_id', validatedData.doctorId)
      .eq('patient_id', validatedData.patientId)
      .single()

    if (appointmentError || !appointment) {
      return NextResponse.json({ error: appointmentError?.message ?? 'Appointment not found' }, { status: 404 })
    }
    if (appointment.appointment_type !== 'telemedicine') {
      return NextResponse.json({ error: 'Appointment is not a telemedicine visit' }, { status: 400 })
    }

    const dailyResponse = await fetch('https://api.daily.co/v1/rooms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.DAILY_API_KEY}`,
      },
      body: JSON.stringify({
        name: `care-connect-${validatedData.appointmentId}`,
        privacy: 'private',
        properties: {
          enable_recording: validatedData.enableRecording,
          enable_screenshare: validatedData.enableScreenShare,
          max_participants: 3,
          exp: Math.floor(Date.now() / 1000) + 3600,
          eject_at_room_exp: true,
        },
      }),
    })

    if (!dailyResponse.ok) {
      return NextResponse.json({ error: 'Failed to create Daily.co room', details: await safeJson(dailyResponse) }, { status: 502 })
    }

    const roomData = await dailyResponse.json()
    const [doctorToken, patientToken] = await Promise.all([
      createMeetingToken(roomData.name, validatedData.doctorId, 'doctor'),
      createMeetingToken(roomData.name, validatedData.patientId, 'patient'),
    ])

    const { error: updateError } = await supabase
      .from('appointments')
      .update({
        video_room_url: roomData.url,
        waiting_room_token: patientToken,
        metadata: {
          daily_room_name: roomData.name,
          doctor_token: doctorToken,
          enable_recording: validatedData.enableRecording,
          enable_screenshare: validatedData.enableScreenShare,
        },
        updated_at: new Date().toISOString(),
      })
      .eq('id', validatedData.appointmentId)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    await supabase.from('audit_logs').insert({
      user_id: validatedData.doctorId,
      action: 'video_room_created',
      resource_type: 'appointments',
      resource_id: validatedData.appointmentId,
      new_data: {
        organization_id: appointment.organization_id,
        room_url: roomData.url,
        room_name: roomData.name,
      },
    })

    return NextResponse.json({
      success: true,
      room: {
        id: roomData.name,
        url: roomData.url,
        doctorToken,
        patientToken,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request data', details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Internal server error' }, { status: 500 })
  }
}

async function createMeetingToken(roomName: string, userId: string, role: 'doctor' | 'patient'): Promise<string> {
  const response = await fetch('https://api.daily.co/v1/meeting-tokens', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.DAILY_API_KEY}`,
    },
    body: JSON.stringify({
      properties: {
        room_name: roomName,
        user_name: `${role}-${userId}`,
        user_id: userId,
        is_owner: role === 'doctor',
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
    }),
  })

  if (!response.ok) {
    throw new Error('Failed to create Daily.co meeting token')
  }

  const data = await response.json()
  return data.token
}

async function safeJson(response: Response) {
  try {
    return await response.json()
  } catch {
    return await response.text()
  }
}
