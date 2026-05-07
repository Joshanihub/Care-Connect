import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export interface SymptomCheckRequest {
  symptoms: string
  patientInfo?: {
    age?: number
    gender?: string
    knownConditions?: string[]
    currentMedications?: string[]
    allergies?: string[]
  }
}

export interface SymptomCheckResponse {
  urgency: 'emergency' | 'urgent' | 'normal' | 'preventive'
  specialty: string
  questions: string[]
  explanation: string
  disclaimer: string
  recommendations: string[]
}

export async function analyzeSymptoms(request: SymptomCheckRequest): Promise<SymptomCheckResponse> {
  const systemPrompt = `You are an expert medical triage AI assistant for CareConnect. 
Your role is to:
1. Ask clarifying questions about symptoms (max 5 follow-ups)
2. Assess urgency level: emergency/urgent/normal/preventive
3. Recommend the appropriate medical specialty
4. Provide a brief, calming explanation
5. ALWAYS remind users this is not a medical diagnosis

Patient context:
- Age: ${request.patientInfo?.age || 'Not provided'}
- Gender: ${request.patientInfo?.gender || 'Not provided'}
- Known conditions: ${request.patientInfo?.knownConditions?.join(', ') || 'None'}
- Current medications: ${request.patientInfo?.currentMedications?.join(', ') || 'None'}
- Allergies: ${request.patientInfo?.allergies?.join(', ') || 'None'}

Respond in structured JSON with: {urgency, specialty, questions, explanation, disclaimer, recommendations}`

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Patient symptoms: ${request.symptoms}`
        }
      ]
    })

    const content = message.content[0]
    if (content.type === 'text') {
      const response = JSON.parse(content.text)
      return {
        ...response,
        disclaimer: "This AI assessment is for informational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition."
      }
    }

    throw new Error('Invalid response format from Claude')
  } catch (error) {
    console.error('Error analyzing symptoms:', error)
    return {
      urgency: 'normal',
      specialty: 'General Practitioner',
      questions: [],
      explanation: 'Unable to analyze symptoms at this time. Please consult with a healthcare professional.',
      disclaimer: "This AI assessment is for informational purposes only and is not a substitute for professional medical advice.",
      recommendations: ['Consult with a healthcare professional', 'Seek immediate care if symptoms worsen']
    }
  }
}

export interface ClinicalDecisionRequest {
  patientSymptoms: string
  patientHistory: string
  vitals?: {
    temperature?: number
    bloodPressure?: string
    heartRate?: number
    oxygenSaturation?: number
  }
  medications?: string[]
}

export interface ClinicalDecisionResponse {
  differentialDiagnosis: Array<{
    condition: string
    probability: 'high' | 'medium' | 'low'
    reasoning: string
  }>
  recommendedTests: string[]
  treatmentOptions: Array<{
    option: string
    evidence: string
    considerations: string[]
  }>
  redFlags: string[]
  references: string[]
}

export async function getClinicalDecisionSupport(request: ClinicalDecisionRequest): Promise<ClinicalDecisionResponse> {
  const systemPrompt = `You are a clinical decision support AI for healthcare professionals at CareConnect.
Provide evidence-based differential diagnoses and treatment recommendations.
Always include appropriate caveats and encourage clinical judgment.

Patient information:
- Symptoms: ${request.patientSymptoms}
- History: ${request.patientHistory}
- Vitals: ${JSON.stringify(request.vitals || {})}
- Current medications: ${request.medications?.join(', ') || 'None'}

Respond in structured JSON with: {differentialDiagnosis, recommendedTests, treatmentOptions, redFlags, references}`

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1500,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: 'Provide clinical decision support for this patient case.'
        }
      ]
    })

    const content = message.content[0]
    if (content.type === 'text') {
      const response = JSON.parse(content.text)
      return {
        ...response,
        disclaimer: "This AI assistance is for informational purposes only and should supplement, not replace, clinical judgment and professional medical expertise."
      }
    }

    throw new Error('Invalid response format from Claude')
  } catch (error) {
    console.error('Error getting clinical decision support:', error)
    return {
      differentialDiagnosis: [],
      recommendedTests: [],
      treatmentOptions: [],
      redFlags: ['Unable to process request - please use clinical judgment'],
      references: []
    }
  }
}

export interface DrugInteractionRequest {
  medications: Array<{
    name: string
    dosage: string
    frequency: string
  }>
  patientInfo?: {
    age?: number
    weight?: number
    kidneyFunction?: 'normal' | 'mild_impairment' | 'moderate_impairment' | 'severe_impairment'
    liverFunction?: 'normal' | 'mild_impairment' | 'moderate_impairment' | 'severe_impairment'
  }
}

export interface DrugInteractionResponse {
  interactions: Array<{
    severity: 'major' | 'moderate' | 'minor'
    description: string
    mechanism: string
    recommendation: string
  }>
  alternatives: string[]
  monitoring: string[]
  disclaimer?: string
}

export async function checkDrugInteractions(request: DrugInteractionRequest): Promise<DrugInteractionResponse> {
  const systemPrompt = `You are a pharmacology AI assistant for CareConnect.
Analyze potential drug interactions and provide safety recommendations.

Medications: ${request.medications.map(med => `${med.name} ${med.dosage} ${med.frequency}`).join(', ')}
Patient factors: ${JSON.stringify(request.patientInfo || {})}

Respond in structured JSON with: {interactions, alternatives, monitoring}`

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: 'Check for potential drug interactions.'
        }
      ]
    })

    const content = message.content[0]
    if (content.type === 'text') {
      const response = JSON.parse(content.text)
      return {
        ...response,
        disclaimer: "This drug interaction check is for informational purposes only. Always consult with a pharmacist or healthcare provider before making medication changes."
      }
    }

    throw new Error('Invalid response format from Claude')
  } catch (error) {
    console.error('Error checking drug interactions:', error)
    return {
      interactions: [],
      alternatives: [],
      monitoring: ['Unable to process interaction check - please consult with pharmacist'],
      disclaimer: "This drug interaction check is for informational purposes only. Always consult with a pharmacist or healthcare provider before making medication changes."
    }
  }
}
