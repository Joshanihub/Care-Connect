import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

const createRoomSchema = z.object({
  appointmentId: z.string(),
  doctorId: z.string(),
  patientId: z.string(),
  enableRecording: z.boolean().default(false),
  enableScreenShare: z.boolean().default(true),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = createRoomSchema.parse(body)

    // Create Daily.co room
    const dailyResponse = await fetch('https://api.daily.co/v1/rooms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.DAILY_API_KEY}`,
      },
      body: JSON.stringify({
        name: `care-connect-${validatedData.appointmentId}`,
        privacy: 'private',
        properties: {
          enable_recording: validatedData.enableRecording,
          enable_screenshare: validatedData.enableScreenShare,
          max_participants: 3, // doctor, patient, optional nurse
          exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour expiry
          eject_at_room_exp: true,
        },
      }),
    })

    if (!dailyResponse.ok) {
      const error = await dailyResponse.json()
      return NextResponse.json(
        { error: 'Failed to create video room', details: error },
        { status: 500 }
      )
    }

    const roomData = await dailyResponse.json()

    // Create meeting tokens for both participants
    const doctorToken = await createMeetingToken(roomData.url, validatedData.doctorId, 'doctor')
    const patientToken = await createMeetingToken(roomData.url, validatedData.patientId, 'patient')

    // Update appointment with video room info
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { error: updateError } = await supabase
      .from('appointments')
      .update({
        video_room_url: roomData.url,
        video_room_id: roomData.name,
        video_room_created_at: new Date().toISOString(),
      })
      .eq('id', validatedData.appointmentId)

    if (updateError) {
      console.error('Failed to update appointment with video room info:', updateError)
    }

    // Log the video consultation start
    await supabase
      .from('audit_logs')
      .insert({
        action: 'video_room_created',
        table_name: 'appointments',
        record_id: validatedData.appointmentId,
        user_id: validatedData.doctorId,
        organization_id: null, // Will be filled by RLS
        metadata: {
          room_url: roomData.url,
          room_name: roomData.name,
          enable_recording: validatedData.enableRecording,
          enable_screenshare: validatedData.enableScreenShare,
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
    console.error('Error creating video room:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function createMeetingToken(roomUrl: string, userId: string, role: string): Promise<string> {
  const response = await fetch('https://api.daily.co/v1/meeting-tokens', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.DAILY_API_KEY}`,
    },
    body: JSON.stringify({
      properties: {
        room_name: roomUrl.split('/').pop(),
        user_name: `${role}-${userId}`,
        user_id: userId,
        is_owner: role === 'doctor',
        exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour expiry
      },
    }),
  })

  if (!response.ok) {
    throw new Error('Failed to create meeting token')
  }

  const data = await response.json()
  return data.token
}
