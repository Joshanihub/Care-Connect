import { NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  patientSummary: z.string().min(1),
  clinicalQuestion: z.string().min(1),
  medications: z.array(z.string()).default([]),
  allergies: z.array(z.string()).default([]),
})

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request data', details: parsed.error.errors }, { status: 400 })
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      {
        error: 'ANTHROPIC_API_KEY is not configured',
        fallback: {
          summary: 'Clinical support is unavailable until Claude credentials are configured.',
          safety: 'Use clinician judgement and local protocols.',
        },
      },
      { status: 503 }
    )
  }

  return NextResponse.json({
    recommendations: [],
    disclaimer: 'Clinical decision support is assistive only and does not replace clinician judgement.',
  })
}
