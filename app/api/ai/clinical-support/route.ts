import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  patientSummary: z.string().min(1),
  clinicalQuestion: z.string().min(1),
  medications: z.array(z.string()).default([]),
  allergies: z.array(z.string()).default([]),
})

const responseSchema = z.object({
  differentialDiagnoses: z.array(z.string()).default([]),
  recommendedActions: z.array(z.string()).default([]),
  medicationRisks: z.array(z.string()).default([]),
  escalation: z.string().default('Use clinician judgment and local protocols.'),
  disclaimer: z.string(),
})

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request data', details: parsed.error.errors }, { status: 400 })
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY is not configured' }, { status: 503 })
  }

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 900,
    system:
      'You are CareConnect clinical decision support for licensed clinicians. Provide concise assistive guidance only. Do not diagnose definitively. Return strict JSON with keys differentialDiagnoses, recommendedActions, medicationRisks, escalation, disclaimer.',
    messages: [
      {
        role: 'user',
        content: JSON.stringify(parsed.data),
      },
    ],
  })

  const text = message.content.find((block) => block.type === 'text')?.text ?? '{}'
  const jsonStart = text.indexOf('{')
  const jsonEnd = text.lastIndexOf('}')
  const candidate = jsonStart >= 0 && jsonEnd >= jsonStart ? text.slice(jsonStart, jsonEnd + 1) : text
  const aiParsed = responseSchema.safeParse(JSON.parse(candidate))

  if (!aiParsed.success) {
    return NextResponse.json({ error: 'Clinical support response failed validation' }, { status: 502 })
  }

  return NextResponse.json(aiParsed.data)
}
