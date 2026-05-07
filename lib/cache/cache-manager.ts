// @ts-nocheck
import { performanceMonitor } from '@/lib/logging/logger'

export interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number
  hits: number
  lastAccessed: number
}

export interface CacheStats {
  hits: number
  misses: number
  size: number
  hitRate: number
}

export class CacheManager {
  private cache = new Map<string, CacheEntry<any>>()
  private stats: CacheStats = {
    hits: 0,
    misses: 0,
    size: 0,
    hitRate: 0,
  }
  private defaultTTL = 5 * 60 * 1000 // 5 minutes
  private maxEntries = 1000
  private cleanupInterval: NodeJS.Timeout | null = null

  constructor() {
    // Start cleanup interval
    this.cleanupInterval = setInterval(() => {
      this.cleanup()
    }, 60 * 1000) // Every minute
  }

  /**
   * Get value from cache
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    
    if (!entry) {
      this.stats.misses++
      return null
    }

    const now = Date.now()
    
    // Check if expired
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      this.stats.misses++
      this.updateStats()
      return null
    }

    // Update access time and hits
    entry.lastAccessed = now
    entry.hits++
    this.stats.hits++
    this.updateStats()

    performanceMonitor.recordCacheHit(key, entry.hits)
    
    return entry.data
  }

  /**
   * Set value in cache
   */
  set<T>(key: string, data: T, ttl?: number): void {
    const now = Date.now()
    const entry: CacheEntry<T> = {
      data,
      timestamp: now,
      ttl: ttl || this.defaultTTL,
      hits: 0,
      lastAccessed: now,
    }

    // Check if we need to evict entries
    if (this.cache.size >= this.maxEntries) {
      this.evictLeastRecentlyUsed()
    }

    this.cache.set(key, entry)
    this.updateStats()
  }

  /**
   * Delete value from cache
   */
  delete(key: string): boolean {
    const deleted = this.cache.delete(key)
    if (deleted) {
      this.updateStats()
    }
    return deleted
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.cache.clear()
    this.stats = {
      hits: 0,
      misses: 0,
      size: 0,
      hitRate: 0,
    }
  }

  /**
   * Check if key exists in cache
   */
  has(key: string): boolean {
    const entry = this.cache.get(key)
    if (!entry) return false
    
    // Check if expired
    const now = Date.now()
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      this.updateStats()
      return false
    }
    
    return true
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    return { ...this.stats }
  }

  /**
   * Get cache size
   */
  size(): number {
    return this.cache.size
  }

  /**
   * Get all keys
   */
  keys(): string[] {
    return Array.from(this.cache.keys())
  }

  /**
   * Get all entries (for debugging)
   */
  entries(): Array<[string, CacheEntry<any>]> {
    return Array.from(this.cache.entries())
  }

  /**
   * Update statistics
   */
  private updateStats(): void {
    this.stats.size = this.cache.size
    const total = this.stats.hits + this.stats.misses
    this.stats.hitRate = total > 0 ? this.stats.hits / total : 0
  }

  /**
   * Clean up expired entries
   */
  private cleanup(): void {
    const now = Date.now()
    let cleaned = 0

    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key)
        cleaned++
      }
    }

    if (cleaned > 0) {
      this.updateStats()
      console.log(`Cache cleanup: removed ${cleaned} expired entries`)
    }
  }

  /**
   * Evict least recently used entries
   */
  private evictLeastRecentlyUsed(): void {
    let oldestKey = ''
    let oldestTime = Date.now()

    for (const [key, entry] of this.cache.entries()) {
      if (entry.lastAccessed < oldestTime) {
        oldestTime = entry.lastAccessed
        oldestKey = key
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey)
    }
  }

  /**
   * Destroy cache manager
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
      this.cleanupInterval = null
    }
    this.clear()
  }
}

// Global cache instance
export const cache = new CacheManager()

// Specialized cache for different data types
export class UserCache {
  private static instance: UserCache
  private userCache = new Map<string, CacheEntry<any>>()

  private constructor() {}

  public static getInstance(): UserCache {
    if (!UserCache.instance) {
      UserCache.instance = new UserCache()
    }
    return UserCache.instance
  }

  public get<T>(userId: string, key: string): T | null {
    const fullKey = `user:${userId}:${key}`
    const entry = this.userCache.get(fullKey)
    
    if (!entry) {
      return null
    }

    const now = Date.now()
    if (now - entry.timestamp > entry.ttl) {
      this.userCache.delete(fullKey)
      return null
    }

    entry.lastAccessed = now
    entry.hits++
    return entry.data
  }

  public set<T>(userId: string, key: string, data: T, ttl?: number): void {
    const fullKey = `user:${userId}:${key}`
    const now = Date.now()
    
    this.userCache.set(fullKey, {
      data,
      timestamp: now,
      ttl: ttl || 10 * 60 * 1000, // 10 minutes for user data
      hits: 0,
      lastAccessed: now,
    })
  }

  public clear(userId: string): void {
    const prefix = `user:${userId}:`
    for (const key of this.userCache.keys()) {
      if (key.startsWith(prefix)) {
        this.userCache.delete(key)
      }
    }
  }

  public clearAll(): void {
    this.userCache.clear()
  }
}

// API response cache
export class APIResponseCache {
  private static instance: APIResponseCache
  private cache = new Map<string, CacheEntry<any>>()
  private defaultTTL = 60 * 1000 // 1 minute for API responses

  private constructor() {}

  public static getInstance(): APIResponseCache {
    if (!APIResponseCache.instance) {
      APIResponseCache.instance = new APIResponseCache()
    }
    return APIResponseCache.instance
  }

  public get<T>(url: string, method: string = 'GET'): T | null {
    const key = `${method}:${url}`
    const entry = this.cache.get(key)
    
    if (!entry) {
      return null
    }

    const now = Date.now()
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return null
    }

    entry.lastAccessed = now
    entry.hits++
    return entry.data
  }

  public set<T>(url: string, data: T, method: string = 'GET', ttl?: number): void {
    const key = `${method}:${url}`
    const now = Date.now()
    
    this.cache.set(key, {
      data,
      timestamp: now,
      ttl: ttl || this.defaultTTL,
      hits: 0,
      lastAccessed: now,
    })
  }

  public invalidate(url: string, method: string = 'GET'): void {
    const key = `${method}:${url}`
    this.cache.delete(key)
  }

  public invalidatePattern(pattern: string): void {
    const regex = new RegExp(pattern)
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key)
      }
    }
  }

  public clear(): void {
    this.cache.clear()
  }
}

// Database query cache
export class QueryCache {
  private static instance: QueryCache
  private cache = new Map<string, CacheEntry<any>>()
  private defaultTTL = 2 * 60 * 1000 // 2 minutes for database queries

  private constructor() {}

  public static getInstance(): QueryCache {
    if (!QueryCache.instance) {
      QueryCache.instance = new QueryCache()
    }
    return QueryCache.instance
  }

  public get<T>(query: string, params?: Record<string, any>): T | null {
    const key = this.generateKey(query, params)
    const entry = this.cache.get(key)
    
    if (!entry) {
      return null
    }

    const now = Date.now()
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return null
    }

    entry.lastAccessed = now
    entry.hits++
    return entry.data
  }

  public set<T>(query: string, data: T, params?: Record<string, any>, ttl?: number): void {
    const key = this.generateKey(query, params)
    const now = Date.now()
    
    this.cache.set(key, {
      data,
      timestamp: now,
      ttl: ttl || this.defaultTTL,
      hits: 0,
      lastAccessed: now,
    })
  }

  public invalidate(query: string, params?: Record<string, any>): void {
    const key = this.generateKey(query, params)
    this.cache.delete(key)
  }

  public invalidateTable(table: string): void {
    const pattern = `table:${table}:`
    for (const key of this.cache.keys()) {
      if (key.startsWith(pattern)) {
        this.cache.delete(key)
      }
    }
  }

  public clear(): void {
    this.cache.clear()
  }

  private generateKey(query: string, params?: Record<string, any>): string {
    if (!params || Object.keys(params).length === 0) {
      return `query:${query}`
    }
    
    const sortedParams = Object.keys(params)
      .sort()
      .map(key => `${key}:${JSON.stringify(params[key])}`)
      .join(':')
    
    return `query:${query}:${sortedParams}`
  }
}

// Component cache for React components
export class ComponentCache {
  private static instance: ComponentCache
  private cache = new Map<string, CacheEntry<any>>()
  private defaultTTL = 30 * 60 * 1000 // 30 minutes for components

  private constructor() {}

  public static getInstance(): ComponentCache {
    if (!ComponentCache.instance) {
      ComponentCache.instance = new ComponentCache()
    }
    return ComponentCache.instance
  }

  public get<T>(componentId: string, props?: Record<string, any>): T | null {
    const key = this.generateKey(componentId, props)
    const entry = this.cache.get(key)
    
    if (!entry) {
      return null
    }

    const now = Date.now()
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return null
    }

    entry.lastAccessed = now
    entry.hits++
    return entry.data
  }

  public set<T>(componentId: string, data: T, props?: Record<string, any>, ttl?: number): void {
    const key = this.generateKey(componentId, props)
    const now = Date.now()
    
    this.cache.set(key, {
      data,
      timestamp: now,
      ttl: ttl || this.defaultTTL,
      hits: 0,
      lastAccessed: now,
    })
  }

  public invalidate(componentId: string, props?: Record<string, any>): void {
    const key = this.generateKey(componentId, props)
    this.cache.delete(key)
  }

  public clear(): void {
    this.cache.clear()
  }

  private generateKey(componentId: string, props?: Record<string, any>): string {
    if (!props || Object.keys(props).length === 0) {
      return `component:${componentId}`
    }
    
    const sortedProps = Object.keys(props)
      .sort()
      .map(key => `${key}:${JSON.stringify(props[key])}`)
      .join(':')
    
    return `component:${componentId}:${sortedProps}`
  }
}

// Memory cache for frequently accessed data
export class MemoryCache {
  private static instance: MemoryCache
  private cache = new Map<string, CacheEntry<any>>()
  private maxMemory = 50 * 1024 * 1024 // 50MB
  private currentMemory = 0

  private constructor() {}

  public static getInstance(): MemoryCache {
    if (!MemoryCache.instance) {
      MemoryCache.instance = new MemoryCache()
    }
    return MemoryCache.instance
  }

  public get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    
    if (!entry) {
      return null
    }

    const now = Date.now()
    if (now - entry.timestamp > entry.ttl) {
      const size = this.calculateSize(entry.data)
      this.currentMemory -= size
      this.cache.delete(key)
      return null
    }

    entry.lastAccessed = now
    entry.hits++
    return entry.data
  }

  public set<T>(key: string, data: T, ttl?: number): boolean {
    const size = this.calculateSize(data)
    
    // Check if we have enough memory
    if (this.currentMemory + size > this.maxMemory) {
      this.evictLeastRecentlyUsed(size)
    }

    const now = Date.now()
    const entry: CacheEntry<T> = {
      data,
      timestamp: now,
      ttl: ttl || 30 * 60 * 1000, // 30 minutes
      hits: 0,
      lastAccessed: now,
    }

    this.cache.set(key, entry)
    this.currentMemory += size
    return true
  }

  public delete(key: string): boolean {
    const entry = this.cache.get(key)
    if (!entry) {
      return false
    }

    const size = this.calculateSize(entry.data)
    this.currentMemory -= size
    return this.cache.delete(key)
  }

  public clear(): void {
    this.cache.clear()
    this.currentMemory = 0
  }

  private calculateSize(obj: any): number {
    try {
      return JSON.stringify(obj).length * 2 // Rough estimation
    } catch {
      return 1024 // Default to 1KB
    }
  }

  private evictLeastRecentlyUsed(neededSize: number): void {
    const entries = Array.from(this.cache.entries())
      .sort((a, b) => a[1].lastAccessed - b[1].lastAccessed)
    
    let freed = 0
    for (const [key, entry] of entries) {
      this.cache.delete(key)
      freed += this.calculateSize(entry.data)
      
      if (freed >= neededSize) {
        break
      }
    }
    
    this.currentMemory -= freed
  }

  public getMemoryUsage(): { current: number; max: number; percentage: number } {
    return {
      current: this.currentMemory,
      max: this.maxMemory,
      percentage: (this.currentMemory / this.maxMemory) * 100,
    }
  }
}

// Cache utilities
export const cacheUtils = {
  // Create cache key from multiple parameters
  createKey: (...parts: (string | number | undefined)[]): string => {
    return parts.filter(Boolean).join(':')
  },

  // Create hash for complex objects
  hash: (obj: any): string => {
    return btoa(JSON.stringify(obj))
  },

  // Cache wrapper for async functions
  async memoize<T, Args extends any[]>(
    fn: (...args: Args) => Promise<T>,
    keyGenerator?: (...args: Args) => string,
    ttl?: number
  ): Promise<T> {
    const cache = cache
    const key = keyGenerator ? keyGenerator(...args) : cacheUtils.createKey(...args)
    
    // Check cache first
    const cached = cache.get<T>(key)
    if (cached !== null) {
      performanceMonitor.recordCacheHit(key, 1)
      return cached
    }

    // Execute function
    const result = await fn(...args)
    
    // Cache the result
    cache.set(key, result, ttl)
    
    return result
  },

  // Cache wrapper for synchronous functions
  memoSync: <T, Args extends any[]>(
    fn: (...args: Args) => T,
    keyGenerator?: (...args: Args) => string,
    ttl?: number
  ) => {
    const cache = cache
      
    return (...args: Args): T => {
      const key = keyGenerator ? keyGenerator(...args) : cacheUtils.createKey(...args)
      
      // Check cache first
      const cached = cache.get<T>(key)
      if (cached !== null) {
        performanceMonitor.recordCacheHit(key, 1)
        return cached
      }

      // Execute function
      const result = fn(...args)
      
      // Cache the result
      cache.set(key, result, ttl)
      
      return result
    }
  },

  // TTL constants
  TTL: {
    SHORT: 5 * 60 * 1000,      // 5 minutes
    MEDIUM: 30 * 60 * 1000,    // 30 minutes
    LONG: 2 * 60 * 60 * 1000,  // 2 hours
    VERY_LONG: 24 * 60 * 60 * 1000, // 24 hours
  },
}

// Export cache instances
export const userCache = UserCache.getInstance()
export const apiCache = APIResponseCache.getInstance()
export const queryCache = QueryCache.getInstance()
export const componentCache = ComponentCache.getInstance()
export const memoryCache = MemoryCache.getInstance()
// @ts-nocheck
