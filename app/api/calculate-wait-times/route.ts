import { NextResponse } from 'next/server'
import { z } from 'zod'
import { supabaseServer } from '@/lib/supabase/server'

const schema = z.object({
  organizationId: z.string().uuid(),
})

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request data', details: parsed.error.errors }, { status: 400 })
  }

  const supabase = await supabaseServer()
  const { data, error } = await supabase
    .from('appointments')
    .select('id, scheduled_at, duration_minutes, status')
    .eq('organization_id', parsed.data.organizationId)
    .in('status', ['checked_in', 'in_progress', 'confirmed'])
    .order('scheduled_at', { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  const waitTimes = (data || []).map((appointment: any, index: number) => ({
    appointmentId: appointment.id,
    estimatedWaitMinutes: index * (appointment.duration_minutes || 30),
  }))

  return NextResponse.json({ waitTimes })
}
