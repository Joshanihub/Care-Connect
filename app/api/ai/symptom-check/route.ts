import { NextResponse } from 'next/server'
import { analyzeSymptoms } from '@/lib/ai/claude'
import { z } from 'zod'

const symptomCheckSchema = z.object({
  symptoms: z.string().min(10),
  patientInfo: z.object({
    age: z.number().optional(),
    gender: z.string().optional(),
    knownConditions: z.array(z.string()).optional(),
    currentMedications: z.array(z.string()).optional(),
    allergies: z.array(z.string()).optional(),
  }).optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = symptomCheckSchema.parse(body)

    const result = await analyzeSymptoms({
      symptoms: validatedData.symptoms,
      patientInfo: validatedData.patientInfo,
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Symptom check error:', error)
    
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
