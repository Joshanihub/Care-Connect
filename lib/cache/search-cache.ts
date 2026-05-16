import { createClient } from '@/lib/supabase/client'
import { supabaseServer } from '@/lib/supabase/server'
import { SupabaseClient } from '@supabase/supabase-js'
import { Database, Json } from '@/types/database'

interface SearchCacheEntry {
  query: string
  proximity?: string
  results: Json
  timestamp: number
  ttl: number // Time to live in milliseconds
}

class SearchCache {
  private cache = new Map<string, SearchCacheEntry>()
  private supabase: SupabaseClient<Database> | null = null
  private readonly DEFAULT_TTL = 5 * 60 * 1000 // 5 minutes

  constructor() {
    // Use appropriate client based on environment
    if (typeof window === 'undefined') {
      // Server-side - initialize asynchronously when needed
      this.initializeServerClient()
    } else {
      // Client-side - initialize asynchronously when needed
      this.initializeClient()
    }
  }

  private async initializeServerClient() {
    try {
      this.supabase = await supabaseServer()
    } catch (error) {
      console.warn('Failed to initialize server Supabase client:', error)
      this.supabase = null
    }
  }

  private async initializeClient() {
    try {
      this.supabase = await createClient()
    } catch (error) {
      console.warn('Failed to initialize client Supabase client:', error)
      this.supabase = null
    }
  }

  private getCacheKey(query: string, proximity?: string): string {
    return `${query.toLowerCase().trim()}:${proximity || 'global'}`
  }

  async get(query: string, proximity?: string): Promise<Json | null> {
    const key = this.getCacheKey(query, proximity)
    
    // Check memory cache first
    const memoryEntry = this.cache.get(key)
    if (memoryEntry && Date.now() - memoryEntry.timestamp < memoryEntry.ttl) {
      console.log('Cache hit (memory):', key)
      return memoryEntry.results
    }

    // Check persistent cache (optional - for production)
    try {
      // Ensure appropriate client is initialized
      if (typeof window === 'undefined' && !this.supabase) {
        await this.initializeServerClient()
      } else if (typeof window !== 'undefined' && !this.supabase) {
        await this.initializeClient()
      }

      if (this.supabase) {
        const { data } = await this.supabase
          .from('search_cache' as any)
          .select('results, timestamp')
          .eq('cache_key', key)
          .single() as any

        if (data && Date.now() - new Date(data.timestamp).getTime() < this.DEFAULT_TTL) {
          console.log('Cache hit (persistent):', key)
          // Update memory cache
          this.cache.set(key, {
            query,
            proximity,
            results: data.results,
            timestamp: Date.now(),
            ttl: this.DEFAULT_TTL
          })
          return data.results
        }
      }
    } catch (error) {
      // Cache table might not exist or other error - ignore
      console.log('Persistent cache check failed:', error)
    }

    return null
  }

  async set(query: string, proximity: string | undefined, results: Json, ttl: number = this.DEFAULT_TTL): Promise<void> {
    const key = this.getCacheKey(query, proximity)
    
    // Update memory cache
    this.cache.set(key, {
      query,
      proximity,
      results,
      timestamp: Date.now(),
      ttl
    })

    // Update persistent cache (optional - for production)
    try {
      // Ensure appropriate client is initialized
      if (typeof window === 'undefined' && !this.supabase) {
        await this.initializeServerClient()
      } else if (typeof window !== 'undefined' && !this.supabase) {
        await this.initializeClient()
      }

      if (this.supabase) {
        await this.supabase
          .from('search_cache' as any)
          .upsert({
            cache_key: key,
            query,
            proximity,
            results,
            timestamp: new Date().toISOString()
          } as any)
      }
    } catch (error) {
      // Cache table might not exist or other error - ignore
      console.log('Persistent cache update failed:', error)
    }
  }

  // Clean up expired entries
  cleanup(): void {
    const now = Date.now()
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key)
      }
    }
  }
}

// Singleton instance
export const searchCache = new SearchCache()

// Cleanup expired entries every 5 minutes
if (typeof window === 'undefined') {
  setInterval(() => searchCache.cleanup(), 5 * 60 * 1000)
}
