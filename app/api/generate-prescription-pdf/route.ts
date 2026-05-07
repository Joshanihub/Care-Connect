import { NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  prescriptionId: z.string().uuid(),
})

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request data', details: parsed.error.errors }, { status: 400 })
  }

  return NextResponse.json({
    prescriptionId: parsed.data.prescriptionId,
    status: 'queued',
    message: 'PDF generation endpoint is ready for a rendering worker integration.',
  })
}
