import { NextResponse } from 'next/server'
import { z } from 'zod'
import { supabaseServer } from '@/lib/supabase/server'

const schema = z.object({
  userId: z.string().uuid(),
  organizationId: z.string().uuid().optional(),
  channels: z.array(z.enum(['in_app', 'email', 'sms', 'push', 'whatsapp'])).min(1),
  title: z.string().min(1),
  body: z.string().min(1),
  type: z.string().default('system'),
  data: z.record(z.any()).default({}),
})

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request data', details: parsed.error.errors }, { status: 400 })
  }

  const supabase = await supabaseServer()
  const rows = parsed.data.channels.map((channel) => ({
    user_id: parsed.data.userId,
    organization_id: parsed.data.organizationId,
    channel,
    type: parsed.data.type,
    title: parsed.data.title,
    body: parsed.data.body,
    data: parsed.data.data,
    sent_at: channel === 'in_app' ? new Date().toISOString() : null,
  }))

  const { data, error } = await supabase.from('notifications').insert(rows).select()
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({
    data,
    externalDelivery: {
      email: Boolean(process.env.RESEND_API_KEY),
      sms: Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
    },
  })
}
