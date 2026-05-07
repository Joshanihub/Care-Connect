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
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = signupSchema.parse(body)

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: validatedData.email,
      password: validatedData.password,
      options: {
        data: {
          role: validatedData.role,
          first_name: validatedData.firstName,
          last_name: validatedData.lastName,
        }
      }
    })

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    if (!authData.user) {
      return NextResponse.json({ error: 'Failed to create user' }, { status: 400 })
    }

    // Create profile
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        role: validatedData.role,
        first_name: validatedData.firstName,
        last_name: validatedData.lastName,
        onboarding_completed: false,
      })

    if (profileError) {
      // Rollback auth user creation
      await supabase.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json({ error: profileError.message }, { status: 400 })
    }

    // Create organization if provided and role is admin
    if (validatedData.organizationName && validatedData.role === 'admin') {
      const { error: orgError } = await supabase
        .from('organizations')
        .insert({
          name: validatedData.organizationName,
          slug: validatedData.organizationName.toLowerCase().replace(/\s+/g, '-'),
          type: 'clinic',
          subscription_plan: 'free',
        })

      if (orgError) {
        console.error('Failed to create organization:', orgError)
        // Don't fail the signup, just log the error
      }
    }

    return NextResponse.json({
      message: 'User created successfully',
      user: authData.user,
    })
  } catch (error) {
    console.error('Signup error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
