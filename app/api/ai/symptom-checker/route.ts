import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import Anthropic from '@anthropic-ai/sdk'

const symptomCheckerSchema = z.object({
  symptoms: z.array(z.string()).min(1),
  duration: z.string().optional(),
  severity: z.enum(['mild', 'moderate', 'severe']).optional(),
  additional_info: z.string().optional(),
  user_id: z.string().uuid().optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = symptomCheckerSchema.parse(body)

    // Initialize Anthropic client if API key is available
    let aiResponse: any = null
    if (process.env.ANTHROPIC_API_KEY) {
      const anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      })

      const prompt = `As a medical AI assistant, analyze these symptoms and provide preliminary assessment:

Symptoms: ${validatedData.symptoms.join(', ')}
Duration: ${validatedData.duration || 'Not specified'}
Severity: ${validatedData.severity || 'Not specified'}
Additional info: ${validatedData.additional_info || 'None'}

Please provide:
1. Possible conditions (most likely first)
2. Urgency level (emergency/urgent/non-urgent)
3. Recommended next steps
4. When to seek immediate care
5. Preventive measures

Disclaimer: This is not a substitute for professional medical advice.`

      try {
        const message = await anthropic.messages.create({
          model: 'claude-3-sonnet-20240229',
          max_tokens: 1000,
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
        })

        aiResponse = message.content[0]
      } catch (aiError) {
        console.error('AI service error:', aiError)
        // Continue with fallback response
      }
    }

    // Fallback response when AI is not available
    const fallbackResponse = {
      possible_conditions: ['General medical consultation needed'],
      urgency_level: 'non-urgent',
      recommended_actions: [
        'Monitor symptoms',
        'Rest and hydrate',
        'Consult with a healthcare professional if symptoms persist',
      ],
      emergency_signs: [
        'Difficulty breathing',
        'Chest pain',
        'Severe headache',
        'High fever',
        'Loss of consciousness',
      ],
      preventive_measures: [
        'Maintain good hygiene',
        'Stay hydrated',
        'Get adequate rest',
        'Avoid known allergens',
      ],
      disclaimer: 'This is not a substitute for professional medical advice. Please consult with a qualified healthcare provider.',
    }

    const response = aiResponse ? {
      ai_analysis: aiResponse,
      fallback: fallbackResponse,
      requires_doctor_consultation: true,
    } : {
      fallback: fallbackResponse,
      requires_doctor_consultation: true,
    }

    // Save conversation if user_id is provided
    if (validatedData.user_id) {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      )

      await supabase
        .from('ai_conversations')
        .upsert({
          user_id: validatedData.user_id,
          session_id: `symptom-checker-${Date.now()}`,
          messages: [
            {
              role: 'user',
              content: JSON.stringify(validatedData),
              timestamp: new Date().toISOString(),
            },
            {
              role: 'assistant',
              content: JSON.stringify(response),
              timestamp: new Date().toISOString(),
            },
          ],
          context: {
            type: 'symptom_checker',
            symptoms: validatedData.symptoms,
          },
          resolved: false,
        })
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Symptom checker error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
