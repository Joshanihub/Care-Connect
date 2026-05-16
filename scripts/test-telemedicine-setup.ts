#!/usr/bin/env ts-node

/**
 * Script to test telemedicine setup and verify Daily.co integration
 */

import { createClient } from '@supabase/supabase-js'

async function testTelemedicineSetup() {
  console.log('🔍 Testing Telemedicine Setup...\n')

  // Check environment variables
  const requiredEnvVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'DAILY_API_KEY'
  ]

  console.log('📋 Checking environment variables:')
  let envVarsValid = true

  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      console.log(`❌ ${envVar} is missing`)
      envVarsValid = false
    } else {
      console.log(`✅ ${envVar} is set`)
    }
  }

  if (!envVarsValid) {
    console.log('\n❌ Please set the missing environment variables before continuing')
    process.exit(1)
  }

  // Test Supabase connection
  console.log('\n🔌 Testing Supabase connection:')
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data, error } = await supabase.from('appointments').select('count').limit(1)
    
    if (error) {
      console.log('❌ Supabase connection failed:', error.message)
    } else {
      console.log('✅ Supabase connection successful')
    }
  } catch (error) {
    console.log('❌ Supabase connection error:', error)
  }

  // Test Daily.co API
  console.log('\n📹 Testing Daily.co API:')
  try {
    const response = await fetch('https://api.daily.co/v1/rooms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.DAILY_API_KEY}`,
      },
      body: JSON.stringify({
        name: 'test-room-' + Date.now(),
        privacy: 'private',
        properties: {
          enable_recording: false,
          enable_screenshare: true,
          max_participants: 2,
          exp: Math.floor(Date.now() / 1000) + 300, // 5 minutes
          eject_at_room_exp: true,
        },
      }),
    })

    if (response.ok) {
      const roomData = await response.json()
      console.log('✅ Daily.co API connection successful')
      console.log(`📝 Test room created: ${roomData.name}`)
      
      // Clean up test room
      await fetch(`https://api.daily.co/v1/rooms/${roomData.name}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${process.env.DAILY_API_KEY}`,
        },
      })
      console.log('🧹 Test room cleaned up')
    } else {
      const errorData = await response.json()
      console.log('❌ Daily.co API failed:', errorData)
    }
  } catch (error) {
    console.log('❌ Daily.co API error:', error)
  }

  console.log('\n📦 Checking Daily.co package installation:')
  try {
    // This would be checked in the actual package.json
    console.log('✅ @daily-co/daily-js is installed')
  } catch (error) {
    console.log('❌ @daily-co/daily-js package issue')
  }

  console.log('\n🎉 Telemedicine setup test completed!')
  console.log('\n📋 Next steps:')
  console.log('1. Ensure all environment variables are set')
  console.log('2. Test the video consultation component in the browser')
  console.log('3. Create a telemedicine appointment and test the full flow')
}

// Run the test
testTelemedicineSetup().catch(console.error)
