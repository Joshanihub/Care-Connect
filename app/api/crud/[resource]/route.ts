import { NextResponse } from 'next/server'
import { z } from 'zod'
import { supabaseServer } from '@/lib/supabase/server'

const resources = [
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
  'lab_orders',
] as const

const resourceSchema = z.enum(resources)

async function getClientAndResource(params: Promise<{ resource: string }>) {
  const { resource } = await params
  const parsed = resourceSchema.safeParse(resource)

  if (!parsed.success) {
    return {
      error: NextResponse.json({ error: 'Unsupported resource' }, { status: 404 }),
      resource: null,
      supabase: null,
    }
  }

  const supabase = await supabaseServer()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return {
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
      resource: null,
      supabase: null,
    }
  }

  return { error: null, resource: parsed.data, supabase }
}

export async function GET(request: Request, context: { params: Promise<{ resource: string }> }) {
  const { error, resource, supabase } = await getClientAndResource(context.params)
  if (error) return error

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  const limit = Math.min(Number(searchParams.get('limit') || 50), 100)

  let query = supabase!.from(resource!).select('*').limit(limit)

  if (id) {
    query = query.eq('id', id)
  }

  const { data, error: queryError } = await query

  if (queryError) {
    return NextResponse.json({ error: queryError.message }, { status: 400 })
  }

  return NextResponse.json({ data })
}

export async function POST(request: Request, context: { params: Promise<{ resource: string }> }) {
  const { error, resource, supabase } = await getClientAndResource(context.params)
  if (error) return error

  const body = await request.json()
  const { data, error: queryError } = await supabase!
    .from(resource!)
    .insert(body)
    .select()
    .single()

  if (queryError) {
    return NextResponse.json({ error: queryError.message }, { status: 400 })
  }

  return NextResponse.json({ data }, { status: 201 })
}

export async function PATCH(request: Request, context: { params: Promise<{ resource: string }> }) {
  const { error, resource, supabase } = await getClientAndResource(context.params)
  if (error) return error

  const body = await request.json()
  const id = body?.id

  if (!id || typeof id !== 'string') {
    return NextResponse.json({ error: 'Missing string id' }, { status: 400 })
  }

  const { data, error: queryError } = await supabase!
    .from(resource!)
    .update(body)
    .eq('id', id)
    .select()
    .single()

  if (queryError) {
    return NextResponse.json({ error: queryError.message }, { status: 400 })
  }

  return NextResponse.json({ data })
}

export async function DELETE(request: Request, context: { params: Promise<{ resource: string }> }) {
  const { error, resource, supabase } = await getClientAndResource(context.params)
  if (error) return error

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  }

  const { error: queryError } = await supabase!
    .from(resource!)
    .delete()
    .eq('id', id)

  if (queryError) {
    return NextResponse.json({ error: queryError.message }, { status: 400 })
  }

  return NextResponse.json({ success: true })
}
