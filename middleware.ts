import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { SECURITY_CONFIG, maskSensitiveData } from '@/lib/security/security-config'

// Simple in-memory rate limiting for the middleware (Note: For production, use Redis or similar)
const rateLimitMap = new Map<string, { count: number; lastReset: number }>()
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute
const MAX_REQUESTS = 100

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const pathname = req.nextUrl.pathname
  const clientIP = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'

  // 1. Enhanced Security Headers
  res.headers.set('X-Content-Type-Options', 'nosniff')
  res.headers.set('X-Frame-Options', 'DENY')
  res.headers.set('X-XSS-Protection', '1; mode=block')
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.headers.set('Permissions-Policy', 'camera=self, microphone=self, geolocation=self')
  
  // Stricter CSP for Dashboard
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/patient') || pathname.startsWith('/doctor')) {
    res.headers.set(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co; frame-src 'self' https://js.stripe.com; object-src 'none';"
    )
  }

  // 2. Simple Rate Limiting Logic
  const now = Date.now()
  const rateLimitInfo = rateLimitMap.get(clientIP) || { count: 0, lastReset: now }
  
  if (now - rateLimitInfo.lastReset > RATE_LIMIT_WINDOW) {
    rateLimitInfo.count = 0
    rateLimitInfo.lastReset = now
  }
  
  rateLimitInfo.count++
  rateLimitMap.set(clientIP, rateLimitInfo)

  if (rateLimitInfo.count > MAX_REQUESTS && process.env.NODE_ENV === 'production') {
    return new NextResponse('Too Many Requests', { status: 429 })
  }

  // 3. Security Logging
  if (process.env.NODE_ENV === 'production') {
    const logData = maskSensitiveData({
      timestamp: new Date().toISOString(),
      ip: clientIP === 'unknown' ? 'masked' : clientIP.split(',')[0]?.trim().substring(0, 8) + '***',
      userAgent: req.headers.get('user-agent')?.substring(0, 50) + '***',
      path: pathname,
      method: req.method,
    })
    
    if (process.env.SECURITY_WEBHOOK_URL) {
      fetch(process.env.SECURITY_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logData)
      }).catch(() => {})
    }
  }

  // 4. Auth & RBAC
  const publicRoutes = [
    '/', 
    '/landing', 
    '/login', 
    '/register', 
    '/forgot-password', 
    '/verify-email',
    '/api/auth/verify',
    '/pricing',
    '/terms',
    '/hipaa',
    '/about',
    '/blog',
    '/contact'
  ]
  const isPublicRoute = publicRoutes.some(route => pathname === route || pathname.startsWith(route))

  if (isPublicRoute || pathname.startsWith('/_next') || pathname.includes('favicon.ico')) {
    return res
  }

  // API Route Security
  if (pathname.startsWith('/api')) {
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
      const contentType = req.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        return new NextResponse('Invalid content type', { status: 415 })
      }
    }
    return res
  }

  // Supabase Auth Check
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => req.cookies.set(name, value))
          cookiesToSet.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { session }, error: sessionError } = await supabase.auth.getSession()

  if (!session || sessionError) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Optimize: Get role from user_metadata first to avoid DB query
  let role = session.user.user_metadata?.role

  if (!role) {
    // Fallback to DB if metadata is missing
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single()
    
    role = profile?.role
  }

  if (!role) {
    return NextResponse.redirect(new URL('/register', req.url))
  }

  // RBAC
  const roleRoutes: Record<string, string[]> = {
    patient: ['/patient', '/appointments', '/medical-records', '/prescriptions', '/telemedicine', '/symptom-checker', '/billing', '/profile', '/settings', '/help', '/clinic-locator', '/messages', '/notifications'],
    doctor: ['/doctor', '/appointments', '/patients', '/medical-records', '/prescriptions', '/telemedicine', '/profile', '/settings', '/help', '/clinic-locator', '/messages', '/notifications'],
    nurse: ['/nurse', '/appointments', '/patients', '/medical-records', '/vitals', '/profile', '/settings', '/help', '/clinic-locator', '/messages', '/notifications'],
    admin: ['/admin', '/dashboard', '/appointments', '/patients', '/staff', '/analytics', '/profile', '/settings', '/help', '/clinic-locator', '/messages', '/notifications'],
    superadmin: ['/admin', '/dashboard', '/appointments', '/patients', '/staff', '/analytics', '/settings', '/profile', '/help', '/clinic-locator', '/messages', '/notifications'],
    pharmacist: ['/pharmacist', '/prescriptions', '/inventory', '/profile', '/settings', '/help', '/clinic-locator', '/messages', '/notifications'],
    lab_technician: ['/lab-technician', '/lab-orders', '/results', '/profile', '/settings', '/help', '/clinic-locator', '/messages', '/notifications'],
  }

  const allowedRoutes = roleRoutes[role] || []
  const hasAccess = allowedRoutes.some(route => pathname.startsWith(route))

  if (!hasAccess && !pathname.startsWith('/onboarding') && !pathname.startsWith('/api')) {
    const dashboardPath = role === 'patient' ? '/patient' : 
                        role === 'doctor' ? '/doctor' : 
                        role === 'admin' || role === 'superadmin' ? '/admin' : 
                        '/dashboard'
    return NextResponse.redirect(new URL(dashboardPath, req.url))
  }

  res.headers.set('x-user-role', role)
  res.headers.set('x-user-id', session.user.id)

  return res
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api).*)',
  ],
}

