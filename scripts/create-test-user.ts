#!/usr/bin/env tsx

import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function createTestUsers() {
  console.log('🔧 Creating test users...')

  const testUsers = [
    {
      email: 'admin@careconnect.test',
      password: 'admin123',
      role: 'superadmin',
      first_name: 'Admin',
      last_name: 'User',
    },
    {
      email: 'doctor@careconnect.test',
      password: 'doctor123',
      role: 'doctor',
      first_name: 'Dr. Sarah',
      last_name: 'Johnson',
    },
    {
      email: 'patient@careconnect.test',
      password: 'patient123',
      role: 'patient',
      first_name: 'John',
      last_name: 'Smith',
    },
    {
      email: 'nurse@careconnect.test',
      password: 'nurse123',
      role: 'nurse',
      first_name: 'Emily',
      last_name: 'Davis',
    },
  ]

  for (const user of testUsers) {
    try {
      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true,
        user_metadata: {
          role: user.role,
          first_name: user.first_name,
          last_name: user.last_name,
        },
      })

      if (authError) {
        if (authError.message.includes('already registered')) {
          console.log(`✅ User ${user.email} already exists`)
          continue
        }
        throw authError
      }

      console.log(`✅ Created auth user: ${user.email}`)

      // Create profile
      if (authData.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            role: user.role,
            first_name: user.first_name,
            last_name: user.last_name,
            onboarding_completed: true,
            is_verified: true,
          })

        if (profileError) {
          console.error(`❌ Profile creation failed for ${user.email}:`, profileError)
        } else {
          console.log(`✅ Created profile for: ${user.email}`)
        }

        // Create role-specific records
        if (user.role === 'doctor') {
          const { error: doctorError } = await supabase
            .from('doctors')
            .insert({
              user_id: authData.user.id,
              specialization: 'General Practice',
              is_available: true,
            })

          if (doctorError) {
            console.error(`❌ Doctor record creation failed:`, doctorError)
          } else {
            console.log(`✅ Created doctor record for: ${user.email}`)
          }
        } else if (user.role === 'patient') {
          const { error: patientError } = await supabase
            .from('patients')
            .insert({
              user_id: authData.user.id,
            })

          if (patientError) {
            console.error(`❌ Patient record creation failed:`, patientError)
          } else {
            console.log(`✅ Created patient record for: ${user.email}`)
          }
        }
      }
    } catch (error) {
      console.error(`❌ Failed to create user ${user.email}:`, error)
    }
  }

  console.log('\n🎉 Test users created successfully!')
  console.log('\n📋 Login Credentials:')
  console.log('┌─────────────────────────────────────────────────┐')
  console.log('│ Email                    │ Password   │ Role  │')
  console.log('├─────────────────────────────────────────────────┤')
  console.log('│ admin@careconnect.test   │ admin123   │ Admin │')
  console.log('│ doctor@careconnect.test  │ doctor123  │ Doctor│')
  console.log('│ patient@careconnect.test │ patient123 │ Patient│')
  console.log('│ nurse@careconnect.test   │ nurse123   │ Nurse │')
  console.log('└─────────────────────────────────────────────────┘')
}

createTestUsers().catch(console.error)
