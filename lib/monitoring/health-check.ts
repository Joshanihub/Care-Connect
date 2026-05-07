// @ts-nocheck
import { createClient } from '@/lib/supabase/client'
import { performanceMonitor } from '@/lib/logging/logger'
import { log, createError, ErrorCode } from '@/lib/logging/logger'

export interface HealthCheckResult {
  status: 'healthy' | 'degraded' | 'unhealthy'
  timestamp: string
  checks: HealthCheck[]
  overallResponseTime: number
}

export interface HealthCheck {
  name: string
  status: 'pass' | 'fail' | 'degraded'
  responseTime: number
  message: string
  details?: Record<string, any>
  error?: string
}

export interface ServiceHealth {
  name: string
  url: string
  timeout: number
  expectedStatus?: number[]
}

export class HealthChecker {
  private supabase = createClient()

  async runHealthCheck(): Promise<HealthCheckResult> {
    const startTime = performance.now()
    const checks: HealthCheck[] = []

    try {
      // Database connectivity check
      const dbCheck = await this.checkDatabase()
      checks.push(dbCheck)

      // External service checks
      const externalChecks = await this.checkExternalServices()
      checks.push(...externalChecks)

      // System resource checks
      const systemChecks = await this.checkSystemResources()
      checks.push(...systemChecks)

      // Business logic checks
      const businessChecks = await this.checkBusinessLogic()
      checks.push(...businessChecks)

      const overallResponseTime = performance.now() - startTime
      const overallStatus = this.determineOverallStatus(checks)

      return {
        status: overallStatus,
        timestamp: new Date().toISOString(),
        checks,
        overallResponseTime,
      }
    } catch (error) {
      log.error('Health check failed', error, { component: 'HealthChecker' })
      
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        checks: [{
          name: 'health_check',
          status: 'fail',
          responseTime: 0,
          message: 'Health check failed to run',
          error: error instanceof Error ? error.message : 'Unknown error',
        }],
        overallResponseTime: 0,
      }
    }
  }

  private async checkDatabase(): Promise<HealthCheck> {
    const startTime = performance.now()
    
    try {
      // Test basic connectivity
      const { error } = await this.supabase.from('profiles').select('count').single()
      
      if (error) {
        return {
          name: 'database',
          status: 'fail',
          responseTime: performance.now() - startTime,
          message: 'Database connection failed',
          error: error.message,
        }
      }

      // Test table access
      const { error: tableError } = await this.supabase
        .from('appointments')
        .select('id')
        .limit(1)
        .single()

      if (tableError) {
        return {
          name: 'database_tables',
          status: 'degraded',
          responseTime: performance.now() - startTime,
          message: 'Database tables accessible but with errors',
          error: tableError.message,
        }
      }

      return {
        name: 'database',
        status: 'pass',
        responseTime: performance.now() - startTime,
        message: 'Database connection and tables working properly',
      }
    } catch (error) {
      return {
        name: 'database',
        status: 'fail',
        responseTime: performance.now() - startTime,
        message: 'Database check failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  private async checkExternalServices(): Promise<HealthCheck[]> {
    const checks: HealthCheck[] = []
    
    // Stripe health check
    const stripeCheck = await this.checkStripeHealth()
    checks.push(stripeCheck)

    // Anthropic AI health check
    const aiCheck = await this.checkAIHealth()
    checks.push(aiCheck)

    // Twilio health check
    const twilioCheck = await this.checkTwilioHealth()
    checks.push(twilioCheck)

    // Daily.co health check
    const dailyCheck = await this.checkDailyHealth()
    checks.push(dailyCheck)

    // Resend health check
    const resendCheck = await this.checkResendHealth()
    checks.push(resendCheck)

    return checks
  }

  private async checkStripeHealth(): Promise<HealthCheck> {
    const startTime = performance.now()
    
    try {
      if (!process.env.STRIPE_SECRET_KEY) {
        return {
          name: 'stripe',
          status: 'degraded',
          responseTime: performance.now() - startTime,
          message: 'Stripe configuration missing',
        }
      }

      // Test Stripe API connectivity
      const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
      await stripe.accounts.list({ limit: 1 })

      return {
        name: 'stripe',
        status: 'pass',
        responseTime: performance.now() - startTime,
        message: 'Stripe API working properly',
      }
    } catch (error) {
      return {
        name: 'stripe',
        status: 'fail',
        responseTime: performance.now() - startTime,
        message: 'Stripe health check failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  private async checkAIHealth(): Promise<HealthCheck> {
    const startTime = performance.now()
    
    try {
      if (!process.env.ANTHROPIC_API_KEY) {
        return {
          name: 'anthropic_ai',
          status: 'degraded',
          responseTime: performance.now() - startTime,
          message: 'Anthropic API configuration missing',
        }
      }

      // Test Claude API connectivity
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: 1,
          messages: [{ role: 'user', content: 'Health check' }],
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      return {
        name: 'anthropic_ai',
        status: 'pass',
        responseTime: performance.now() - startTime,
        message: 'Anthropic AI API working properly',
      }
    } catch (error) {
      return {
        name: 'anthropic_ai',
        status: 'fail',
        responseTime: performance.now() - startTime,
        message: 'Anthropic AI health check failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  private async checkTwilioHealth(): Promise<HealthCheck> {
    const startTime = performance.now()
    
    try {
      if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
        return {
          name: 'twilio',
          status: 'degraded',
          responseTime: performance.now() - startTime,
          message: 'Twilio configuration missing',
        }
      }

      const twilio = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
      await twilio.api.accounts.list({ limit: 1 })

      return {
        name: 'twilio',
        status: 'pass',
        responseTime: performance.now() - startTime,
        message: 'Twilio API working properly',
      }
    } catch (error) {
      return {
        name: 'twilio',
        status: 'fail',
        responseTime: performance.now() - startTime,
        message: 'Twilio health check failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  private async checkDailyHealth(): Promise<HealthCheck> {
    const startTime = performance.now()
    
    try {
      if (!process.env.DAILY_API_KEY) {
        return {
          name: 'daily_co',
          status: 'degraded',
          responseTime: performance.now() - startTime,
          message: 'Daily.co API configuration missing',
        }
      }

      const response = await fetch('https://api.daily.co/v1/rooms', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${process.env.DAILY_API_KEY}`,
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      return {
        name: 'daily_co',
        status: 'pass',
        responseTime: performance.now() - startTime,
        message: 'Daily.co API working properly',
      }
    } catch (error) {
      return {
        name: 'daily_co',
        status: 'fail',
        responseTime: performance.now() - startTime,
        message: 'Daily.co health check failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  private async checkResendHealth(): Promise<HealthCheck> {
    const startTime = performance.now()
    
    try {
      if (!process.env.RESEND_API_KEY) {
        return {
          name: 'resend',
          status: 'degraded',
          responseTime: performance.now() - startTime,
          message: 'Resend API configuration missing',
        }
      }

      const resend = require('resend')(process.env.RESEND_API_KEY)
      await resend.emails.send({
        from: 'health-check@careconnect.app',
        to: 'test@careconnect.app',
        subject: 'Health Check',
        html: '<p>Health check successful</p>',
      })

      return {
        name: 'resend',
        status: 'pass',
        responseTime: performance.now() - startTime,
        message: 'Resend API working properly',
      }
    } catch (error) {
      return {
        name: 'resend',
        status: 'fail',
        responseTime: performance.now() - startTime,
        message: 'Resend health check failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  private async checkSystemResources(): Promise<HealthCheck[]> {
    const checks: HealthCheck[] = []

    // Memory usage
    const memoryCheck = this.checkMemoryUsage()
    checks.push(memoryCheck)

    // Disk space
    const diskCheck = this.checkDiskSpace()
    checks.push(diskCheck)

    // CPU usage
    const cpuCheck = this.checkCPUUsage()
    checks.push(cpuCheck)

    return checks
  }

  private checkMemoryUsage(): HealthCheck {
    const startTime = performance.now()
    
    try {
      const memoryUsage = process.memoryUsage()
      const usedMemoryMB = memoryUsage.heapUsed / 1024 / 1024
      const totalMemoryMB = memoryUsage.heapTotal / 1024 / 1024
      const memoryUsagePercent = (usedMemoryMB / totalMemoryMB) * 100

      let status: 'pass' | 'degraded' | 'fail'
      let message: string

      if (memoryUsagePercent > 90) {
        status = 'fail'
        message = 'Memory usage critically high'
      } else if (memoryUsagePercent > 75) {
        status = 'degraded'
        message = 'Memory usage high'
      } else {
        status = 'pass'
        message = 'Memory usage normal'
      }

      return {
        name: 'memory',
        status,
        responseTime: performance.now() - startTime,
        message: `${message} (${usedMemoryMB.toFixed(2)}MB / ${totalMemoryMB.toFixed(2)}MB)`,
        details: {
          usedMemoryMB: usedMemoryMB,
          totalMemoryMB: totalMemoryMB,
          usagePercent: memoryUsagePercent,
        },
      }
    } catch (error) {
      return {
        name: 'memory',
        status: 'fail',
        responseTime: performance.now() - startTime,
        message: 'Memory check failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  private checkDiskSpace(): HealthCheck {
    const startTime = performance.now()
    
    try {
      // This is a simplified disk space check
      // In production, you'd use proper system commands or libraries
      const fs = require('fs')
      const stats = fs.statSync('./')
      
      // For now, just check if we can access the file system
      return {
        name: 'disk_space',
        status: 'pass',
        responseTime: performance.now() - startTime,
        message: 'File system accessible',
        details: {
          available: 'N/A',
        },
      }
    } catch (error) {
      return {
        name: 'disk_space',
        status: 'fail',
        responseTime: performance.now() - startTime,
        message: 'Disk space check failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  private checkCPUUsage(): HealthCheck {
    const startTime = performance.now()
    
    try {
      const startUsage = process.cpuUsage()
      
      // Simulate some work to measure CPU
      const busyTime = performance.now()
      while (performance.now() - busyTime < 100) {
        // Busy work
        Math.random()
      }
      
      const endUsage = process.cpuUsage()
      const cpuPercent = (endUsage.user + endUsage.system) / 1000 * 100

      let status: 'pass' | 'degraded' | 'fail'
      let message: string

      if (cpuPercent > 90) {
        status = 'fail'
        message = 'CPU usage critically high'
      } else if (cpuPercent > 75) {
        status = 'degraded'
        message = 'CPU usage high'
      } else {
          status = 'pass'
          message = 'CPU usage normal'
      }

      return {
        name: 'cpu',
        status,
        responseTime: performance.now() - startTime,
        message: `${message} (${cpuPercent.toFixed(2)}%)`,
        details: {
          cpuPercent,
          userPercent: endUsage.user / 10,
          systemPercent: endUsage.system / 10,
        },
      }
    } catch (error) {
      return {
        name: 'cpu',
        status: 'fail',
        responseTime: performance.now() - startTime,
        message: 'CPU check failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  private async checkBusinessLogic(): Promise<HealthCheck[]> {
    const checks: HealthCheck[] = []

    // Check if there are any critical appointments that need attention
    const appointmentCheck = await this.checkPendingAppointments()
    checks.push(appointmentCheck)

    // Check if lab orders are being processed properly
    const labCheck = await this.checkLabOrderProcessing()
    checks.push(labCheck)

    // Check if notifications are being sent properly
    const notificationCheck = await this.checkNotificationDelivery()
    checks.push(notificationCheck)

    return checks
  }

  private async checkPendingAppointments(): Promise<HealthCheck> {
      const startTime = performanceMonitor.startTimer('pending_appointments_check')
      
      try {
        const { data: appointments, error } = await this.supabase
          .from('appointments')
          .select('id, status, scheduled_at')
          .in('status', ['pending', 'confirmed'])
          .lte('scheduled_at', new Date().toISOString())
          .order('scheduled_at', { ascending: true })

        performanceMonitor.endTimer('pending_appointments_check')

        if (error) {
          throw error
        }

        const urgentCount = appointments?.filter(a => {
          const scheduledTime = new Date(a.scheduled_at)
          const now = new Date()
          const timeDiff = scheduledTime.getTime() - now.getTime()
          return timeDiff < 60 * 60 * 1000 // Within 1 hour
        }).length || 0

        let status: 'pass' | 'degraded' | 'fail'
        let message: string

        if (urgentCount > 10) {
          status = 'fail'
          message = 'Too many urgent appointments pending'
        } else if (urgentCount > 5) {
          status = 'degraded'
          message = 'Several urgent appointments pending'
        } else {
          status = 'pass'
          message = 'Appointment system working properly'
        }

        return {
          name: 'pending_appointments',
          status,
          responseTime: performanceMonitor.getMetric('pending_appointments_check'),
          message: `${message} (${urgentCount} urgent)`,
          details: {
            pendingCount: appointments?.length || 0,
            urgentCount,
          },
        }
      } catch (error) {
        performanceMonitor.endTimer('pending_appointments_check')
        return {
          name: 'pending_appointments',
          status: 'fail',
          responseTime: performanceMonitor.getMetric('pending_appointments_check'),
          message: 'Failed to check pending appointments',
          error: error instanceof Error ? error.message : 'Unknown error',
        }
      }
    }

    private async checkLabOrderProcessing(): Promise<HealthCheck> {
      const startTime = performanceMonitor.startTimer('lab_order_processing')
      
      try {
        const { data: labOrders, error } = await this.supabase
          .from('lab_orders')
          .select('id, status, ordered_at')
          .in('status', ['ordered', 'sample_collected', 'processing'])
          .order('ordered_at', { ascending: true })

        performanceMonitor.endTimer('lab_order_processing')

        if (error) {
          throw error
        }

        const oldOrders = labOrders?.filter(order => {
          const orderTime = new Date(order.ordered_at)
          const now = new Date()
          const hoursSinceOrder = (now.getTime() - orderTime.getTime()) / (1000 * 60 * 60)
          return hoursSinceOrder > 24 // Older than 24 hours
        }).length || 0

        let status: 'pass' | 'degraded' | 'fail'
        let message: string

        if (oldOrders > 20) {
          status = 'fail'
          message = 'Too many old lab orders pending'
        } else if (oldOrders > 10) {
          status = 'degraded'
          message = 'Several old lab orders pending'
        } else {
          status = 'pass'
          message = 'Lab order processing working properly'
        }

        return {
          name: 'lab_order_processing',
          status,
          responseTime: performanceMonitor.getMetric('lab_order_processing'),
          message: `${message} (${oldOrders} old)`,
          details: {
            pendingCount: labOrders?.length || 0,
            oldCount: oldOrders,
          },
        }
      } catch (error) {
        performanceMonitor.endTimer('lab_order_processing')
        return {
          name: 'lab_order_processing',
          status: 'fail',
          responseTime: performanceMonitor.getMetric('lab_order_processing'),
          message: 'Failed to check lab order processing',
          error: error instanceof Error ? error.message : 'Unknown error',
        }
      }
    }

    private async checkNotificationDelivery(): Promise<HealthCheck> {
      const startTime = performanceMonitor.startTimer('notification_delivery')
      
      try {
        // Check if notification service is configured
        if (!process.env.RESEND_API_KEY) {
          performanceMonitor.endTimer('notification_delivery')
          return {
            name: 'notification_delivery',
            status: 'degraded',
            responseTime: performanceMonitor.getMetric('notification_delivery'),
            message: 'Notification service not configured',
          }
        }

        // For now, just check if we can create a notification
        const { error } = await this.supabase
          .from('notifications')
          .insert({
            user_id: 'health-check',
            title: 'Health Check Test',
            body: 'This is a test notification',
            type: 'info',
            is_read: false,
          })

        performanceMonitor.endTimer('notification_delivery')

        if (error) {
          throw error
        }

        return {
          name: 'notification_delivery',
          status: 'pass',
          responseTime: performanceMonitor.getMetric('notification_delivery'),
          message: 'Notification delivery working properly',
        }
      } catch (error) {
        performanceMonitor.endTimer('notification_delivery')
        return {
          name: 'notification_delivery',
          status: 'fail',
          responseTime: performanceMonitor.getMetric('notification_delivery'),
          message: 'Notification delivery failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        }
      }
    }

  private determineOverallStatus(checks: HealthCheck[]): 'healthy' | 'degraded' | 'unhealthy' {
    const failedChecks = checks.filter(check => check.status === 'fail')
    const degradedChecks = checks.filter(check => check.status === 'degraded')
    
    if (failedChecks.length > 0) {
      return 'unhealthy'
    } else if (degradedChecks.length > 0) {
      return 'degraded'
    } else {
      return 'healthy'
    }
  }
}

export const healthChecker = new HealthChecker()

// Health check endpoint
export async function healthCheckHandler(request: Request) {
  try {
    const result = await healthChecker.runHealthCheck()
    
    return Response.json(result, {
      status: result.status === 'healthy' ? 200 : result.status === 'degraded' ? 503 : 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    })
  } catch (error) {
    log.error('Health check endpoint error', error)
    return Response.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: 'Health check endpoint failed',
      },
      { status: 500 }
    )
  }
}

// Performance metrics endpoint
export async function metricsHandler(request: Request) {
  try {
    const metrics = performanceMonitor.getAllMetrics()
    
    return Response.json({
      timestamp: new Date().toISOString(),
      metrics,
    }, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    })
  } catch (error) {
    log.error('Performance metrics endpoint error', error)
    return Response.json(
      {
        timestamp: new Date().toISOString(),
        error: 'Performance metrics endpoint failed',
        metrics: {},
      },
      { status: 500 }
    )
  }
}
