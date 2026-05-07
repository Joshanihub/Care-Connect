import { NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  appointmentId: z.string().uuid(),
  payer: z.string().min(1),
  policyNumber: z.string().min(1),
})

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request data', details: parsed.error.errors }, { status: 400 })
  }

  return NextResponse.json({
    claimId: `claim_${parsed.data.appointmentId.slice(0, 8)}`,
    status: 'received',
  })
}
