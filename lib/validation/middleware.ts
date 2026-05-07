// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createError, ErrorCode, log } from '@/lib/logging/logger'

// Validation middleware factory
export function withValidation<T>(schema: z.ZodSchema<T>) {
  return async (request: NextRequest, handler: (data: T, request: NextRequest) => Promise<NextResponse>) => {
    try {
      const body = await request.json()
      const validatedData = schema.parse(body)
      return await handler(validatedData, request)
    } catch (error) {
      if (error instanceof z.ZodError) {
        const validationErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }))
        
        log.warn('Validation failed', { 
          errors: validationErrors, 
          path: request.url 
        })
        
        return NextResponse.json(
          {
            error: 'Validation failed',
            code: ErrorCode.VALIDATION_ERROR,
            details: validationErrors,
          },
          { status: 400 }
        )
      }
      
      log.error('Unexpected validation error', error)
      return NextResponse.json(
        {
          error: 'Invalid request',
          code: ErrorCode.INVALID_INPUT,
        },
        { status: 400 }
      )
    }
  }
}

// Rate limiting middleware
export function withRateLimit(maxRequests: number = 10, windowMs: number = 60000) {
  const requests = new Map<string, { count: number; resetTime: number }>()
  
  return async (request: NextRequest, handler: (request: NextRequest) => Promise<NextResponse>) => {
    const clientIP = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
    const now = Date.now()
    const windowStart = now - windowMs
    
    // Clean up old entries
    for (const [ip, data] of requests.entries()) {
      if (data.resetTime < now) {
        requests.delete(ip)
      }
    }
    
    // Check current request count
    const clientData = requests.get(clientIP) || { count: 0, resetTime: now + windowMs }
    
    if (clientData.count >= maxRequests) {
      log.warn('Rate limit exceeded', { ip: clientIP, count: clientData.count })
      
      return NextResponse.json(
        {
          error: 'Too many requests',
          code: ErrorCode.RATE_LIMIT_EXCEEDED,
          retryAfter: Math.ceil((clientData.resetTime - now) / 1000),
        },
        { 
          status: 429,
          headers: {
            'Retry-After': Math.ceil((clientData.resetTime - now) / 1000).toString(),
            'X-RateLimit-Limit': maxRequests.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': clientData.resetTime.toString(),
          }
        }
      )
    }
    
    // Update request count
    requests.set(clientIP, {
      count: clientData.count + 1,
      resetTime: clientData.resetTime,
    })
    
    const response = await handler(request)
    
    // Add rate limit headers
    response.headers.set('X-RateLimit-Limit', maxRequests.toString())
    response.headers.set('X-RateLimit-Remaining', (maxRequests - clientData.count - 1).toString())
    response.headers.set('X-RateLimit-Reset', clientData.resetTime.toString())
    
    return response
  }
}

// Authentication middleware
export function withAuth(roles?: string[]) {
  return async (request: NextRequest, handler: (request: NextRequest, user: any) => Promise<NextResponse>) => {
    try {
      // Get authorization header
      const authHeader = request.headers.get('authorization')
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return NextResponse.json(
          {
            error: 'Unauthorized',
            code: ErrorCode.UNAUTHORIZED,
          },
          { status: 401 }
        )
      }
      
      const token = authHeader.substring(7)
      
      // Verify token with Supabase
      const { createClient } = await import('@/lib/supabase/server')
      const supabase = createClient()
      
      const { data: { user }, error } = await supabase.auth.getUser(token)
      
      if (error || !user) {
        return NextResponse.json(
          {
            error: 'Invalid token',
            code: ErrorCode.UNAUTHORIZED,
          },
          { status: 401 }
        )
      }
      
      // Get user profile with role
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      
      if (profileError || !profile) {
        return NextResponse.json(
          {
            error: 'User profile not found',
            code: ErrorCode.UNAUTHORIZED,
          },
          { status: 401 }
        )
      }
      
      // Check role permissions
      if (roles && !roles.includes(profile.role)) {
        return NextResponse.json(
          {
            error: 'Insufficient permissions',
            code: ErrorCode.FORBIDDEN,
          },
          { status: 403 }
        )
      }
      
      return await handler(request, { ...user, profile })
    } catch (error) {
      log.error('Authentication error', error)
      return NextResponse.json(
        {
          error: 'Authentication failed',
          code: ErrorCode.UNAUTHORIZED,
        },
        { status: 401 }
      )
    }
  }
}

// Organization access middleware
export function withOrganizationAccess() {
  return async (request: NextRequest, handler: (request: NextRequest, user: any, organization: any) => Promise<NextResponse>) => {
    try {
      // This would be called after withAuth, so we have user context
      const authHeader = request.headers.get('authorization')
      const token = authHeader?.substring(7)
      
      const { createClient } = await import('@/lib/supabase/server')
      const supabase = createClient()
      
      const { data: { user } } = await supabase.auth.getUser(token!)
      
      // Get user's organization
      const { data: profile } = await supabase
        .from('profiles')
        .select('organization_id')
        .eq('id', user.id)
        .single()
      
      if (!profile.organization_id) {
        return NextResponse.json(
          {
            error: 'User not associated with an organization',
            code: ErrorCode.FORBIDDEN,
          },
          { status: 403 }
        )
      }
      
      // Get organization details
      const { data: organization } = await supabase
        .from('organizations')
        .select('*')
        .eq('id', profile.organization_id)
        .single()
      
      if (!organization || !organization.is_active) {
        return NextResponse.json(
          {
            error: 'Organization not found or inactive',
            code: ErrorCode.FORBIDDEN,
          },
          { status: 403 }
        )
      }
      
      return await handler(request, user, organization)
    } catch (error) {
      log.error('Organization access error', error)
      return NextResponse.json(
        {
          error: 'Organization access failed',
          code: ErrorCode.FORBIDDEN,
        },
        { status: 403 }
      )
    }
  }
}

// CORS middleware
export function withCors(allowedOrigins: string[] = ['*']) {
  return async (request: NextRequest, handler: (request: NextRequest) => Promise<NextResponse>) => {
    const origin = request.headers.get('origin')
    
    // Check if origin is allowed
    const isAllowed = allowedOrigins.includes('*') || allowedOrigins.includes(origin || '')
    
    const response = await handler(request)
    
    // Add CORS headers
    if (isAllowed) {
      response.headers.set('Access-Control-Allow-Origin', origin || '*')
    }
    
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
    response.headers.set('Access-Control-Allow-Credentials', 'true')
    
    return response
  }
}

// Content type validation middleware
export function withContentType(allowedTypes: string[] = ['application/json']) {
  return async (request: NextRequest, handler: (request: NextRequest) => Promise<NextResponse>) => {
    const contentType = request.headers.get('content-type')
    
    if (!contentType || !allowedTypes.some(type => contentType.includes(type))) {
      return NextResponse.json(
        {
          error: 'Unsupported content type',
          code: ErrorCode.INVALID_INPUT,
          details: `Expected: ${allowedTypes.join(', ')}`,
        },
        { status: 415 }
      )
    }
    
    return await handler(request)
  }
}

// Request size validation middleware
export function withMaxSize(maxSizeBytes: number = 10 * 1024 * 1024) { // 10MB default
  return async (request: NextRequest, handler: (request: NextRequest) => Promise<NextResponse>) => {
    const contentLength = request.headers.get('content-length')
    
    if (contentLength && parseInt(contentLength) > maxSizeBytes) {
      return NextResponse.json(
        {
          error: 'Request too large',
          code: ErrorCode.INVALID_INPUT,
          details: `Maximum size: ${maxSizeBytes / 1024 / 1024}MB`,
        },
        { status: 413 }
      )
    }
    
    return await handler(request)
  }
}

// Security headers middleware
export function withSecurityHeaders() {
  return async (request: NextRequest, handler: (request: NextRequest) => Promise<NextResponse>) => {
    const response = await handler(request)
    
    // Add security headers
    response.headers.set('X-Content-Type-Options', 'nosniff')
    response.headers.set('X-Frame-Options', 'DENY')
    response.headers.set('X-XSS-Protection', '1; mode=block')
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
    
    return response
  }
}

// Request logging middleware
export function withRequestLogging() {
  return async (request: NextRequest, handler: (request: NextRequest) => Promise<NextResponse>) => {
    const startTime = Date.now()
    const method = request.method
    const url = request.url
    const userAgent = request.headers.get('user-agent') || 'unknown'
    const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
    
    log.info('Request started', {
      method,
      url,
      userAgent,
      ip,
    })
    
    try {
      const response = await handler(request)
      
      const duration = Date.now() - startTime
      const status = response.status
      
      log.info('Request completed', {
        method,
        url,
        status,
        duration,
        userAgent,
        ip,
      })
      
      return response
    } catch (error) {
      const duration = Date.now() - startTime
      
      log.error('Request failed', error, {
        method,
        url,
        duration,
        userAgent,
        ip,
      })
      
      throw error
    }
  }
}

// Error handling middleware
export function withErrorHandler() {
  return async (request: NextRequest, handler: (request: NextRequest) => Promise<NextResponse>) => {
    try {
      return await handler(request)
    } catch (error) {
      log.error('Unhandled request error', error, {
        url: request.url,
        method: request.method,
      })
      
      if (error instanceof Error) {
        return NextResponse.json(
          {
            error: error.message,
            code: ErrorCode.INTERNAL_SERVER_ERROR,
          },
          { status: 500 }
        )
      }
      
      return NextResponse.json(
        {
          error: 'Internal server error',
          code: ErrorCode.INTERNAL_SERVER_ERROR,
        },
        { status: 500 }
      )
    }
  }
}

// Compose multiple middleware
export function composeMiddleware<T extends NextRequest>(
  ...middlewares: Array<(request: T, handler: (request: T) => Promise<NextResponse>) => Promise<NextResponse>>
): (handler: (request: T) => Promise<NextResponse>) => (request: T) => Promise<NextResponse> {
  return (handler: (request: T) => Promise<NextResponse>) => {
    return middlewares.reduceRight(
      (acc, middleware) => (request: T) => middleware(request, acc),
      handler
    )
  }
}

// Predefined middleware combinations
export const apiMiddleware = composeMiddleware(
  withRequestLogging(),
  withErrorHandler(),
  withSecurityHeaders(),
  withCors(),
  withContentType(),
  withMaxSize(),
  withRateLimit()
)

export const protectedApiMiddleware = composeMiddleware(
  withRequestLogging(),
  withErrorHandler(),
  withSecurityHeaders(),
  withCors(),
  withContentType(),
  withMaxSize(),
  withRateLimit(),
  withAuth()
)

export const adminApiMiddleware = composeMiddleware(
  withRequestLogging(),
  withErrorHandler(),
  withSecurityHeaders(),
  withCors(),
  withContentType(),
  withMaxSize(),
  withRateLimit(5), // Lower rate limit for admin endpoints
  withAuth(['admin', 'superadmin'])
)

export const organizationApiMiddleware = composeMiddleware(
  withRequestLogging(),
  withErrorHandler(),
  withSecurityHeaders(),
  withCors(),
  withContentType(),
  withMaxSize(),
  withRateLimit(),
  withAuth(),
  withOrganizationAccess()
)
