import { toast } from '@/hooks/use-toast'

export interface RetryOptions {
  maxRetries?: number
  baseDelay?: number
  maxDelay?: number
  backoffFactor?: number
  shouldRetry?: (error: any) => boolean
  onRetry?: (error: any, attempt: number) => void
}

const defaultRetryOptions: Required<RetryOptions> = {
  maxRetries: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  backoffFactor: 2,
  shouldRetry: (error: any) => {
    // Retry on network errors and 5xx server errors
    return (
      error.name === 'TypeError' || // Network error
      error.name === 'TimeoutError' || // Timeout
      (error.status >= 500 && error.status < 600) || // Server errors
      error.status === 429 // Rate limiting
    )
  },
  onRetry: (error: any, attempt: number) => {
    console.warn(`Retry attempt ${attempt} for error:`, error)
  }
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const opts = { ...defaultRetryOptions, ...options }
  let lastError: any

  for (let attempt = 0; attempt <= opts.maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error

      // Don't retry on last attempt
      if (attempt === opts.maxRetries) {
        break
      }

      // Check if we should retry this error
      if (!opts.shouldRetry(error)) {
        break
      }

      // Calculate delay with exponential backoff
      const delay = Math.min(
        opts.baseDelay * Math.pow(opts.backoffFactor, attempt),
        opts.maxDelay
      )

      // Notify about retry
      opts.onRetry(error, attempt + 1)

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }

  throw lastError
}

// Standardized error handler for API calls
export function handleApiError(error: any, context: string = 'API operation') {
  console.error(`${context} failed:`, error)

  let message = 'An unexpected error occurred'
  let description = 'Please try again later'

  if (error.name === 'TimeoutError') {
    message = 'Request timed out'
    description = 'The server took too long to respond. Please try again.'
  } else if (error.name === 'TypeError') {
    message = 'Network error'
    description = 'Please check your internet connection and try again.'
  } else if (error.status === 429) {
    message = 'Too many requests'
    description = 'Please wait a moment before trying again.'
  } else if (error.status === 401) {
    message = 'Authentication required'
    description = 'Please log in to continue.'
  } else if (error.status === 403) {
    message = 'Access denied'
    description = 'You do not have permission to perform this action.'
  } else if (error.status === 404) {
    message = 'Not found'
    description = 'The requested resource could not be found.'
  } else if (error.status >= 500) {
    message = 'Server error'
    description = 'The server encountered an error. Please try again later.'
  }

  toast({
    title: message,
    description,
    variant: 'destructive'
  })

  return { message, description, error }
}

// Safe async function wrapper with error handling
export async function safeAsync<T>(
  operation: () => Promise<T>,
  context: string = 'Operation'
): Promise<{ data?: T; error?: any }> {
  try {
    const data = await operation()
    return { data }
  } catch (error) {
    handleApiError(error, context)
    return { error }
  }
}

// Database operation wrapper with retry and error handling
export async function safeDbOperation<T>(
  operation: () => Promise<T>,
  context: string = 'Database operation'
): Promise<{ data?: T; error?: any }> {
  return safeAsync(() => withRetry(operation), context)
}
