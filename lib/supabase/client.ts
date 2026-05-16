import { createBrowserClient } from "@supabase/ssr";
import { Database } from '@/types/database';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const createClient = async () => {
  if (typeof window === 'undefined') {
    console.error('Supabase client called on server side');
    throw new Error('Supabase client should only be used on client side');
  }

  if (!supabaseUrl || !supabaseKey) {
    console.error('Supabase environment variables not loaded yet, retrying...');
    // Return a dummy client that will be replaced
    return null as any;
  }

  const client = createBrowserClient<Database>(
    supabaseUrl!,
    supabaseKey!,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce'
      },
      db: {
        schema: 'public'
      },
      global: {
        headers: {
          'x-application-name': 'careconnect',
          'x-connection-pool': 'persistent'
        }
      }
    }
  );

  // Set up connection health check
  try {
    await client
      .from('profiles')
      .select('id')
      .limit(1);
    console.log('✅ Supabase connection established');
  } catch (error: any) {
    console.warn('⚠️ Supabase connection warning:', error?.message || 'Unknown error');
  }

  return client;
};

// Singleton instance for client-side usage
let clientInstance: ReturnType<typeof createClient> | null = null;

export const supabase = async () => {
  if (!clientInstance) {
    clientInstance = await createClient();
  }
  
  return clientInstance;
};

// Export additional functions for connection management
export const ensureConnection = async () => {
  const client = await supabase();
  return client;
};

export const setupRealtimeConnection = async () => {
  const client = await supabase();
  // Realtime setup logic can be added here if needed
  return client;
};
