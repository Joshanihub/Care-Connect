import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const email = url.searchParams.get('email')

    if (!email) {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 })
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const listResponse = await supabase.auth.admin.listUsers()
    const authError = listResponse.error
    if (authError) {
      console.error('Verification status auth error:', authError)
      return NextResponse.json({ verified: false })
    }

    const users = Array.isArray(listResponse.data?.users) ? listResponse.data.users : []
    const authUser = users.find((user: any) => user?.email === email)
    if (!authUser) {
      return NextResponse.json({ verified: false })
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('is_verified')
      .eq('id', authUser.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json({ verified: false })
    }

    return NextResponse.json({ verified: profile.is_verified === true })
  } catch (error) {
    console.error('Verification status error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
