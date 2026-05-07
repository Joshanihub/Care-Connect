import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { sendVerificationEmail } from '@/lib/email'

const resendSchema = z.object({
  email: z.string().email(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email } = resendSchema.parse(body)

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // 1. Check if user exists in Auth
    const { data: { users }, error: authError } = await supabase.auth.admin.listUsers()
    const authUser = users.find(u => u.email === email)

    // We use a generic message even if user doesn't exist for security
    const successResponse = NextResponse.json({ message: 'If an account exists and is not verified, a new link has been sent.' })

    if (authError || !authUser) {
      return successResponse
    }

    // Check if profile is already verified
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, first_name, is_verified')
      .eq('id', authUser.id)
      .single()

    if (profileError || !profile) {
      return successResponse
    }

    if (profile.is_verified) {
      return NextResponse.json({ error: 'Email is already verified. Please log in.' }, { status: 400 })
    }

    // 2. Delete any existing unexpired tokens to keep it clean (optional)
    await supabase
      .from('email_verifications')
      .delete()
      .eq('user_id', profile.id)
      .filter('verified_at', 'is', null)

    // 3. Generate new token
    const verificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
    const expiresAt = new Date()
    expiresAt.setHours(expiresAt.getHours() + 24)

    const { error: tokenError } = await supabase
      .from('email_verifications')
      .insert({
        user_id: profile.id,
        email: email,
        token: verificationToken,
        expires_at: expiresAt.toISOString(),
      })

    if (tokenError) {
      throw tokenError
    }

    // 4. Send email
    await sendVerificationEmail(email, verificationToken, profile.first_name)

    return successResponse
  } catch (error: any) {
    console.error('Resend verification error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
