import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { User } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

export type ApiProfile = {
  id: string
  organization_id: string | null
  role: string
  first_name: string | null
  last_name: string | null
  is_verified: boolean | null
}

export type AuthenticatedApiContext = {
  user: User
  profile: ApiProfile
  supabase: ReturnType<typeof createClient<Database>>
}

export function forbidden(message = 'Forbidden') {
  return NextResponse.json({ error: message }, { status: 403 })
}

export function hasOrgAccess(profile: ApiProfile, organizationId?: string | null) {
  if (profile.role === 'superadmin') return true
  return Boolean(profile.organization_id && organizationId && profile.organization_id === organizationId)
}

export function isClinicalRole(profile: ApiProfile) {
  return ['doctor', 'nurse', 'admin', 'superadmin'].includes(profile.role)
}

export async function requireApiAuth(): Promise<
  | { context: AuthenticatedApiContext; response?: never }
  | { context?: never; response: NextResponse }
> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { response: NextResponse.json({ error: 'Server authentication is not configured' }, { status: 503 }) }
  }

  const cookieStore = await cookies()
  const authClient = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll() {
          // API handlers in this app only need to read the current session.
        },
      },
    }
  )

  const {
    data: { user },
    error: userError,
  } = await authClient.auth.getUser()

  if (userError || !user) {
    return { response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  const supabase = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  )

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, organization_id, role, first_name, last_name, is_verified')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return { response: NextResponse.json({ error: 'Profile not found' }, { status: 403 }) }
  }

  return {
    context: {
      user,
      profile: profile as ApiProfile,
      supabase,
    },
  }
}
