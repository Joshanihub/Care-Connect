import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['patient', 'doctor', 'admin']),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  organizationName: z.string().optional(),
  organizationId: z.string().uuid().optional(),
  phone: z.string().optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = signupSchema.parse(body)
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Create auth user via admin API to bypass public signup restrictions
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: validatedData.email,
      password: validatedData.password,
      email_confirm: false, // We handle confirmation via our custom token/email flow
      user_metadata: {
        role: validatedData.role,
        first_name: validatedData.firstName,
        last_name: validatedData.lastName,
      }
    })

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    if (!authData.user) {
      return NextResponse.json({ error: 'Failed to create user' }, { status: 400 })
    }

    let organizationId = validatedData.organizationId

    if (!organizationId && validatedData.organizationName && validatedData.role === 'admin') {
      const { data: orgData, error: orgError } = await supabase
        .from('organizations')
        .insert({
          name: validatedData.organizationName,
          slug: validatedData.organizationName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
          type: 'clinic',
          subscription_plan: 'free',
          subscription_status: 'active',
        })
        .select('id')
        .single()

      if (orgError) {
        await supabase.auth.admin.deleteUser(authData.user.id)
        return NextResponse.json({ error: orgError.message }, { status: 400 })
      }

      organizationId = orgData.id
    }

    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        organization_id: organizationId,
        role: validatedData.role,
        first_name: validatedData.firstName,
        last_name: validatedData.lastName,
        phone: validatedData.phone,
        onboarding_completed: false,
      })

    if (profileError) {
      // Rollback auth user creation
      await supabase.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json({ error: profileError.message }, { status: 400 })
    }

    if (validatedData.role === 'patient') {
      const { error: patientError } = await supabase
        .from('patients')
        .insert({
          id: authData.user.id,
          organization_id: organizationId,
          medical_record_number: `MRN-${authData.user.id.slice(0, 8).toUpperCase()}`,
        })

      if (patientError) {
        await supabase.auth.admin.deleteUser(authData.user.id)
        return NextResponse.json({ error: patientError.message }, { status: 400 })
      }
    }

    if (validatedData.role === 'doctor') {
      const { error: doctorError } = await supabase
        .from('doctors')
        .insert({
          id: authData.user.id,
          organization_id: organizationId,
          license_number: `PENDING-${authData.user.id.slice(0, 8).toUpperCase()}`,
          specializations: ['General Practice'],
        })

      if (doctorError) {
        await supabase.auth.admin.deleteUser(authData.user.id)
        return NextResponse.json({ error: doctorError.message }, { status: 400 })
      }
    }

    // --- CUSTOM VERIFICATION LOGIC ---
    // Generate a secure verification token
    const verificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // Token expires in 24 hours

    const { error: tokenError } = await supabase
      .from('email_verifications')
      .insert({
        user_id: authData.user.id,
        email: validatedData.email,
        token: verificationToken,
        expires_at: expiresAt.toISOString(),
      });

    const isDevEmailVerificationDisabled = process.env.DISABLE_EMAIL_VERIFICATION === 'true' ||
      (!process.env.RESEND_FROM_EMAIL && process.env.NODE_ENV !== 'production')

    if (tokenError) {
      console.error('Error creating verification token:', tokenError);
      // We don't rollback the whole user for a token failure, but we log it
    } else if (isDevEmailVerificationDisabled) {
      console.warn('Email verification is disabled in development. Auto-confirming the new account.');
      await supabase.auth.admin.updateUserById(authData.user.id, {
        email_confirm: true,
        email_confirmed_at: new Date().toISOString(),
      })

      const { error: autoConfirmProfileError } = await supabase
        .from('profiles')
        .update({ is_verified: true })
        .eq('id', authData.user.id)

      if (autoConfirmProfileError) {
        console.error('Failed to auto-confirm profile in development:', autoConfirmProfileError)
      }
    } else {
      // Send the custom verification email
      try {
        const { sendVerificationEmail } = await import('@/lib/email');
        await sendVerificationEmail(validatedData.email, verificationToken, validatedData.firstName);
      } catch (emailError) {
        console.error('Failed to send verification email:', emailError);
      }
    }
    // ---------------------------------

    return NextResponse.json({
      message: 'User created successfully',
      user: authData.user,
    })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }
    console.error('Signup error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
