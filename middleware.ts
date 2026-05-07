import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { SECURITY_CONFIG, maskSensitiveData } from '@/lib/security/security-config'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const pathname = req.nextUrl.pathname
  const clientIP = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'

  // Add security headers
  res.headers.set('X-Content-Type-Options', 'nosniff')
  res.headers.set('X-Frame-Options', 'DENY')
  res.headers.set('X-XSS-Protection', '1; mode=block')
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

  // Log security events (in production, you'd use a proper logging service)
  if (process.env.NODE_ENV === 'production') {
    console.log('Security Event:', {
      timestamp: new Date().toISOString(),
      ip: clientIP,
      userAgent: req.headers.get('user-agent'),
      path: pathname,
      method: req.method,
    })
  }

  // Public routes that don't require authentication
  const publicRoutes = ['/', '/landing', '/login', '/register', '/forgot-password', '/verify-email']
  const isPublicRoute = publicRoutes.some(route => pathname === route || pathname.startsWith(route))

  // Skip middleware for public routes and API routes
  if (isPublicRoute || pathname.startsWith('/_next')) {
    return res
  }

  // Additional security for API routes
  if (pathname.startsWith('/api')) {
    // Validate content type for POST/PUT requests
    if (['POST', 'PUT'].includes(req.method)) {
      const contentType = req.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        return new NextResponse('Invalid content type', { status: 415 })
      }
    }

    // Add API-specific security headers
    res.headers.set('Access-Control-Allow-Origin', SECURITY_CONFIG.api.allowedOrigins.join(', '))
    res.headers.set('Access-Control-Allow-Methods', SECURITY_CONFIG.api.allowedMethods.join(', '))
    res.headers.set('Access-Control-Allow-Headers', SECURITY_CONFIG.api.allowedHeaders.join(', '))
    res.headers.set('Access-Control-Allow-Credentials', 'true')

    return res
  }

  // Create Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // Get user session
  const { data: { session }, error } = await supabase.auth.getSession()

  if (!session || error) {
    // Redirect to login if no session
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Get user profile to check role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, onboarding_completed')
    .eq('id', session.user.id)
    .single()

  if (!profile) {
    // User exists but no profile - redirect to onboarding
    return NextResponse.redirect(new URL('/register', req.url))
  }

  // Check onboarding completion
  if (!profile.onboarding_completed && !pathname.startsWith('/onboarding')) {
    return NextResponse.redirect(new URL('/onboarding', req.url))
  }

  // Role-based access control
  const role = profile.role
  const roleRoutes: Record<string, string[]> = {
    patient: ['/patient', '/appointments', '/medical-records', '/prescriptions', '/telemedicine', '/symptom-checker'],
    doctor: ['/doctor', '/appointments', '/patients', '/medical-records', '/prescriptions', '/telemedicine'],
    nurse: ['/nurse', '/appointments', '/patients', '/medical-records', '/vitals'],
    admin: ['/admin', '/dashboard', '/appointments', '/patients', '/staff', 'analytics'],
    superadmin: ['/admin', '/dashboard', '/appointments', '/patients', '/staff', 'analytics', '/settings'],
    pharmacist: ['/pharmacist', '/prescriptions', '/inventory'],
    lab_technician: ['/lab-technician', '/lab-orders', '/results'],
  }

  // Check if user has access to the requested route
  const allowedRoutes = roleRoutes[role] || []
  const hasAccess = allowedRoutes.some(route => pathname.startsWith(route))

  if (!hasAccess) {
    // Redirect to role-specific dashboard
    const dashboardPath = role === 'patient' ? '/patient' : 
                        role === 'doctor' ? '/doctor' : 
                        role === 'admin' || role === 'superadmin' ? '/admin' : 
                        '/dashboard'
    return NextResponse.redirect(new URL(dashboardPath, req.url))
  }

  // Add user info to response headers for client-side use
  res.headers.set('x-user-role', role)
  res.headers.set('x-user-id', session.user.id)

  return res
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api (API routes)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|api).*)',
  ],
}
