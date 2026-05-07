export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4,
}

export interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  context?: Record<string, any>
  userId?: string
  organizationId?: string
  requestId?: string
  error?: Error
  stack?: string
}

export class Logger {
  private static instance: Logger
  private logLevel: LogLevel = LogLevel.INFO
  private logs: LogEntry[] = []
  private maxLogs = 1000

  private constructor() {
    this.logLevel = this.getLogLevelFromEnv()
  }

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger()
    }
    return Logger.instance
  }

  private getLogLevelFromEnv(): LogLevel {
    const envLevel = process.env.LOG_LEVEL?.toUpperCase()
    switch (envLevel) {
      case 'DEBUG':
        return LogLevel.DEBUG
      case 'INFO':
        return LogLevel.INFO
      case 'WARN':
        return LogLevel.WARN
      case 'ERROR':
        return LogLevel.ERROR
      case 'FATAL':
        return LogLevel.FATAL
      default:
        return LogLevel.INFO
    }
  }

  public setLogLevel(level: LogLevel): void {
    this.logLevel = level
  }

  public debug(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, message, context)
  }

  public info(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.INFO, message, context)
  }

  public warn(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.WARN, message, context)
  }

  public error(message: string, error?: Error, context?: Record<string, any>): void {
    this.log(LogLevel.ERROR, message, context, error)
  }

  public fatal(message: string, error?: Error, context?: Record<string, any>): void {
    this.log(LogLevel.FATAL, message, context, error)
  }

  private log(
    level: LogLevel,
    message: string,
    context?: Record<string, any>,
    error?: Error
  ): void {
    if (level < this.logLevel) {
      return
    }

    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      userId: this.getCurrentUserId(),
      organizationId: this.getCurrentOrganizationId(),
      requestId: this.getCurrentRequestId(),
      error,
      stack: error?.stack,
    }

    this.addLog(logEntry)
    this.outputLog(logEntry)
  }

  private addLog(logEntry: LogEntry): void {
    this.logs.push(logEntry)
    if (this.logs.length > this.maxLogs) {
      this.logs.shift()
    }
  }

  private outputLog(logEntry: LogEntry): void {
    const logString = this.formatLog(logEntry)
    
    // Console output
    if (logEntry.level >= LogLevel.ERROR) {
      console.error(logString)
    } else if (logEntry.level >= LogLevel.WARN) {
      console.warn(logString)
    } else {
      console.log(logString)
    }

    // Send to external logging service (Sentry, etc.)
    this.sendToExternalService(logEntry)
  }

  private formatLog(logEntry: LogEntry): string {
    const contextStr = logEntry.context ? ` | ${JSON.stringify(logEntry.context)}` : ''
    const errorStr = logEntry.error ? ` | Error: ${logEntry.error.message}` : ''
    const stackStr = logEntry.stack ? ` | Stack: ${logEntry.stack}` : ''
    
    return `[${logEntry.timestamp}] ${LogLevel[logEntry.level]} ${logEntry.message}${contextStr}${errorStr}${stackStr}`
  }

  private sendToExternalService(logEntry: LogEntry): void {
    // Send to Sentry if available
    if (typeof window !== 'undefined' && (window as any).Sentry) {
      try {
        (window as any).Sentry.captureMessage(logEntry.message, {
          level: this.getSentryLevel(logEntry.level),
          extra: {
            context: logEntry.context,
            userId: logEntry.userId,
            organizationId: logEntry.organizationId,
            requestId: logEntry.requestId,
            tags: {
              component: 'care-connect',
              environment: process.env.NODE_ENV,
            },
          },
        })
      } catch (error) {
        console.error('Failed to send log to Sentry:', error)
      }
    }

    // Send to other logging services if needed
    // Could integrate with LogRocket, DataDog, etc.
  }

  private getSentryLevel(level: LogLevel): string {
    switch (level) {
      case LogLevel.DEBUG:
        return 'debug'
      case LogLevel.INFO:
        return 'info'
      case LogLevel.WARN:
        return 'warning'
      case LogLevel.ERROR:
        return 'error'
      case LogLevel.FATAL:
        return 'fatal'
      default:
        return 'info'
    }
  }

  private getCurrentUserId(): string | undefined {
    // This would typically come from auth context
    return undefined
  }

  private getCurrentOrganizationId(): string | undefined {
    // This would typically come from auth context
    return undefined
  }

  private getCurrentRequestId(): string | undefined {
    // This would typically come from request context
    return undefined
  }

  public getLogs(): LogEntry[] {
    return [...this.logs]
  }

  public clearLogs(): void {
    this.logs = []
  }

  public exportLogs(): string {
    return JSON.stringify(this.logs, null, 2)
  }

  public importLogs(logsJson: string): void {
    try {
      const importedLogs = JSON.parse(logsJson) as LogEntry[]
      this.logs = [...importedLogs]
    } catch (error) {
      console.error('Failed to import logs:', error)
    }
  }
}

// Create singleton instance
export const logger = Logger.getInstance()

// Convenience functions
export const log = {
  debug: (message: string, context?: Record<string, any>) => logger.debug(message, context),
  info: (message: string, context?: Record<string, any>) => logger.info(message, context),
  warn: (message: string, context?: Record<string, any>) => logger.warn(message, context),
  error: (message: string, error?: Error, context?: Record<string, any>) => logger.error(message, error, context),
  fatal: (message: string, error?: Error, context?: Record<string, any>) => logger.fatal(message, error, context),
}

// Error class for structured error handling
export class AppError extends Error {
  public readonly code: string
  public readonly statusCode: number
  public readonly isOperational: boolean
  public readonly context?: Record<string, any>

  constructor(
    message: string,
    code: string = 'UNKNOWN_ERROR',
    statusCode: number = 500,
    isOperational: boolean = false,
    context?: Record<string, any>
  ) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.statusCode = statusCode
    this.isOperational = isOperational
    this.context = context
  }

  public toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      statusCode: this.statusCode,
      isOperational: this.isOperational,
      context: this.context,
      stack: this.stack,
    }
  }
}

// Common error codes
export enum ErrorCode {
  // Authentication errors
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  
  // Validation errors
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_INPUT = 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD = 'MISSING_REQUIRED_FIELD',
  
  // Database errors
  DATABASE_ERROR = 'DATABASE_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  DUPLICATE_ENTRY = 'DUPLICATE_ENTRY',
  CONSTRAINT_VIOLATION = 'CONSTRAINT_VIOLATION',
  
  // Business logic errors
  APPOINTMENT_UNAVAILABLE = 'APPOINTMENT_UNAVAILABLE',
  PRESCRIPTION_EXPIRED = 'PRESCRIPTION_EXPIRED',
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',
  
  // External service errors
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  VIDEO_CALL_FAILED = 'VIDEO_CALL_FAILED',
  
  // System errors
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
}

// Convenience functions for creating common errors
export const createError = (
  message: string,
  code: ErrorCode = ErrorCode.INTERNAL_SERVER_ERROR,
  statusCode: number = 500,
  context?: Record<string, any>
) => {
  return new AppError(message, code, statusCode, false, context)
}

export const createAuthError = (
  message: string,
  code: ErrorCode = ErrorCode.UNAUTHORIZED,
  statusCode: number = 401
) => {
  return new AppError(message, code, statusCode, false)
}

export const createValidationError = (
  message: string,
  context?: Record<string, any>
) => {
  return new AppError(message, ErrorCode.VALIDATION_ERROR, 400, false, context)
}

export const createNotFoundError = (
  message: string,
  context?: Record<string, any>
) => {
  return new AppError(message, ErrorCode.NOT_FOUND, 404, false, context)
}

export const createDatabaseError = (
  message: string,
  error?: Error,
  context?: Record<string, any>
) => {
  return new AppError(message, ErrorCode.DATABASE_ERROR, 500, false, context)
}

export const createExternalServiceError = (
  message: string,
  serviceName: string,
  context?: Record<string, any>
) => {
  return new AppError(
    `${serviceName}: ${message}`,
    ErrorCode.EXTERNAL_SERVICE_ERROR,
    502,
    false,
    context
  )
}

// Performance monitoring
export class PerformanceMonitor {
  private static instance: PerformanceMonitor
  private metrics: Map<string, number> = new Map()

  public static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor()
    }
    return PerformanceMonitor.instance
  }

  public startTimer(name: string): void {
    this.metrics.set(name, performance.now())
  }

  public endTimer(name: string): number {
    const startTime = this.metrics.get(name)
    if (startTime === undefined) {
      return 0
    }
    const duration = performance.now() - startTime
    this.metrics.set(name, duration)
    return duration
  }

  public getMetric(name: string): number {
    return this.metrics.get(name) || 0
  }

  public getAllMetrics(): Record<string, number> {
    return Object.fromEntries(this.metrics)
  }

  public clearMetrics(): void {
    this.metrics.clear()
  }

  public recordApiCall(endpoint: string, duration: number, statusCode: number): void {
    const metricName = `api_${endpoint.replace(/[^a-zA-Z0-9]/g, '_')}_${statusCode}`
    this.metrics.set(metricName, (this.metrics.get(metricName) || 0) + duration)
  }

  public recordDatabaseQuery(table: string, duration: number, recordCount?: number): void {
    const metricName = `db_${table}_query`
    this.metrics.set(metricName, (this.metrics.get(metricName) || 0) + duration)
    if (recordCount) {
      this.metrics.set(`${metricName}_records`, recordCount)
    }
  }

  public recordCacheHit(key: string, hit: boolean): void {
    const metricName = hit ? 'cache_hits' : 'cache_misses'
    this.metrics.set(metricName, (this.metrics.get(metricName) || 0) + 1)
    this.metrics.set(`cache_${key.replace(/[^a-zA-Z0-9]/g, '_')}`, hit ? 1 : 0)
  }
}

export const performanceMonitor = PerformanceMonitor.getInstance()
