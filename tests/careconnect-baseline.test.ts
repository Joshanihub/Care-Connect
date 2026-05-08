import { describe, expect, it } from 'vitest'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { symptomCheckRequestSchema } from '@/lib/validation/schemas'
import { POST as clinicalSupportPost } from '@/app/api/ai/clinical-support/route'

describe('CareConnect production baseline', () => {
  it('keeps symptom checker validation aligned with patient intake data', () => {
    const parsed = symptomCheckRequestSchema.parse({
      symptoms: ['chest tightness', 'shortness of breath'],
      severity: 'severe',
      age: 48,
      gender: 'female',
      allergies: 'penicillin',
    })

    expect(parsed.symptoms).toHaveLength(2)
    expect(parsed.severity).toBe('severe')
  })

  it('ships a fresh Supabase baseline with RLS and all core tables', () => {
    const sql = readFileSync(
      resolve(process.cwd(), 'supabase/migrations/001_careconnect_baseline.sql'),
      'utf8'
    )

    for (const table of [
      'organizations',
      'profiles',
      'doctors',
      'patients',
      'appointments',
      'medical_records',
      'prescriptions',
      'vital_signs',
      'reviews',
      'notifications',
      'ai_conversations',
      'payments',
      'subscription_plans',
      'lab_orders',
      'audit_logs',
    ]) {
      expect(sql).toContain(`create table if not exists public.${table}`)
      expect(sql).toContain(`alter table public.${table} enable row level security`)
    }

    expect(sql).toContain('organization_id uuid references public.organizations')
    expect(sql).toContain('geometry(Point, 4326)')
    expect(sql).toContain('insert into public.subscription_plans')
  })

  it('fails clinical support safely when Claude is not configured', async () => {
    const previousKey = process.env.ANTHROPIC_API_KEY
    delete process.env.ANTHROPIC_API_KEY

    const response = await clinicalSupportPost(
      new Request('http://localhost/api/ai/clinical-support', {
        method: 'POST',
        body: JSON.stringify({
          patientSummary: 'Adult patient with persistent cough.',
          clinicalQuestion: 'What follow-up questions should be asked?',
        }),
      })
    )
    const payload = await response.json()

    expect(response.status).toBe(503)
    expect(payload.error).toContain('ANTHROPIC_API_KEY')

    if (previousKey) {
      process.env.ANTHROPIC_API_KEY = previousKey
    }
  })
})
