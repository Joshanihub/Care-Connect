import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!url || !anon) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in environment')
  process.exit(1)
}

const supabase = createClient(url, anon, {
  auth: { persistSession: false },
})

const email = process.argv[2]
const password = process.argv[3]

if (!email || !password) {
  console.error('Usage: npx ts-node scripts/test-signin.ts you@example.com yourPassword')
  process.exit(1)
}

;(async () => {
  try {
    const res = await supabase.auth.signInWithPassword({ email, password })
    console.log('Supabase signInWithPassword response:')
    console.log(JSON.stringify(res, null, 2))
  } catch (err) {
    console.error('Unexpected error calling signInWithPassword:', err)
  }
})()
