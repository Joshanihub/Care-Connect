/**
 * Supabase Connection Manager
 * Handles persistent database connections with health checks and reconnection logic
 */

import { supabase, ensureConnection, setupRealtimeConnection } from './client';
import { supabaseServer } from './server';

export interface ConnectionStatus {
  isConnected: boolean;
  lastChecked: Date;
  error?: string;
  reconnectAttempts: number;
}

class ConnectionManager {
  private status: ConnectionStatus = {
    isConnected: false,
    lastChecked: new Date(),
    reconnectAttempts: 0
  };

  private healthCheckInterval: NodeJS.Timeout | null = null;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // Start with 1 second

  /**
   * Initialize the connection manager with health checks
   */
  async initialize(): Promise<void> {
    console.log('🚀 Initializing Supabase Connection Manager...');
    
    // Initial connection check
    await this.checkConnection();
    
    // Set up periodic health checks
    this.startHealthChecks();
    
    // Set up realtime connection
    if (typeof window !== 'undefined') {
      setupRealtimeConnection();
    }
    
    console.log('✅ Connection Manager initialized');
  }

  /**
   * Check current connection status
   */
  async checkConnection(): Promise<ConnectionStatus> {
    try {
      const client = ensureConnection();
      const { error } = await client.from('profiles').select('id').limit(1);
      const isConnected = !error;
      
      this.status = {
        isConnected,
        lastChecked: new Date(),
        reconnectAttempts: isConnected ? 0 : this.status.reconnectAttempts
      };

      if (isConnected) {
        console.log('✅ Database connection healthy');
      } else {
        console.warn('⚠️ Database connection issue detected');
        await this.attemptReconnection();
      }

      return this.status;
    } catch (error: any) {
      this.status = {
        isConnected: false,
        lastChecked: new Date(),
        error: error?.message || 'Unknown connection error',
        reconnectAttempts: this.status.reconnectAttempts
      };

      console.error('❌ Connection check failed:', error);
      await this.attemptReconnection();
      
      return this.status;
    }
  }

  /**
   * Attempt to reconnect with exponential backoff
   */
  private async attemptReconnection(): Promise<void> {
    if (this.status.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('🚨 Max reconnection attempts reached. Please check your connection.');
      return;
    }

    this.status.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.status.reconnectAttempts - 1);
    
    console.log(`🔄 Reconnection attempt ${this.status.reconnectAttempts}/${this.maxReconnectAttempts} in ${delay}ms...`);
    
    setTimeout(async () => {
      await this.checkConnection();
    }, delay);
  }

  /**
   * Start periodic health checks
   */
  private startHealthChecks(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }

    // Check connection every 30 seconds
    this.healthCheckInterval = setInterval(async () => {
      await this.checkConnection();
    }, 30000);
  }

  /**
   * Stop health checks (useful for cleanup)
   */
  stopHealthChecks(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }
  }

  /**
   * Get current connection status
   */
  getStatus(): ConnectionStatus {
    return { ...this.status };
  }

  /**
   * Force a reconnection attempt
   */
  async forceReconnect(): Promise<void> {
    console.log('🔄 Forcing reconnection...');
    this.status.reconnectAttempts = 0;
    await this.checkConnection();
  }

  /**
   * Execute a database operation with connection retry logic
   */
  async executeWithRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3
  ): Promise<T> {
    let lastError: any;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        // Ensure connection before operation
        const connectionStatus = await this.checkConnection();
        if (!connectionStatus.isConnected) {
          throw new Error('Database connection not available');
        }
        
        return await operation();
      } catch (error: any) {
        lastError = error;
        console.warn(`Operation attempt ${attempt} failed:`, error?.message || error);
        
        if (attempt < maxRetries) {
          // Wait before retry with exponential backoff
          const delay = 1000 * Math.pow(2, attempt - 1);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    throw lastError;
  }

  /**
   * Server-side connection check
   */
  async checkServerConnection(): Promise<ConnectionStatus> {
    try {
      const client = await supabaseServer();
      const { error } = await client.from('profiles').select('id').limit(1);
      
      return {
        isConnected: !error,
        lastChecked: new Date(),
        error: error?.message,
        reconnectAttempts: 0
      };
    } catch (error: any) {
      return {
        isConnected: false,
        lastChecked: new Date(),
        error: error?.message || 'Server connection failed',
        reconnectAttempts: 0
      };
    }
  }
}

// Export singleton instance
export const connectionManager = new ConnectionManager();

// Initialize connection manager when module is imported
if (typeof window !== 'undefined') {
  // Client-side initialization
  connectionManager.initialize();
}

// Export utility functions
export const getConnectionStatus = () => connectionManager.getStatus();
export const forceReconnect = () => connectionManager.forceReconnect();
export const executeWithRetry = <T>(operation: () => Promise<T>, maxRetries?: number) => 
  connectionManager.executeWithRetry(operation, maxRetries);
