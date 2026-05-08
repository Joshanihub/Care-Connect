import { createClient } from '@/lib/supabase/client'

interface SearchCacheEntry {
  query: string
  proximity?: string
  results: any
  timestamp: number
  ttl: number // Time to live in milliseconds
}

class SearchCache {
  private cache = new Map<string, SearchCacheEntry>()
  private supabase = createClient()
  private readonly DEFAULT_TTL = 5 * 60 * 1000 // 5 minutes

  private getCacheKey(query: string, proximity?: string): string {
    return `${query.toLowerCase().trim()}:${proximity || 'global'}`
  }

  async get(query: string, proximity?: string): Promise<any | null> {
    const key = this.getCacheKey(query, proximity)
    
    // Check memory cache first
    const memoryEntry = this.cache.get(key)
    if (memoryEntry && Date.now() - memoryEntry.timestamp < memoryEntry.ttl) {
      console.log('Cache hit (memory):', key)
      return memoryEntry.results
    }

    // Check persistent cache (optional - for production)
    try {
      const { data } = await this.supabase
        .from('search_cache')
        .select('results, timestamp')
        .eq('cache_key', key)
        .single()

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
    } catch (error) {
      // Cache table might not exist or other error - ignore
      console.log('Persistent cache check failed:', error)
    }

    return null
  }

  async set(query: string, proximity: string | undefined, results: any, ttl: number = this.DEFAULT_TTL): Promise<void> {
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
      await this.supabase
        .from('search_cache')
        .upsert({
          cache_key: key,
          query,
          proximity,
          results,
          timestamp: new Date().toISOString()
        })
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
