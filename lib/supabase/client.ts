import { createBrowserClient } from "@supabase/ssr";
import { Database } from '@/types/database';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const createClient = () => {
  if (typeof window === 'undefined') {
    throw new Error('Supabase browser client should only be used on the client side');
  }

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Supabase browser environment variables are not configured');
  }

  return createBrowserClient<Database>(
    supabaseUrl,
    supabaseKey,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
      db: {
        schema: 'public',
      },
      global: {
        headers: {
          'x-application-name': 'careconnect',
          'x-connection-pool': 'persistent',
        },
      },
    }
  );
};

let clientInstance: ReturnType<typeof createClient> | null = null;

export const supabase = () => {
  if (!clientInstance) {
    clientInstance = createClient();
  }

  return clientInstance;
};

export const ensureConnection = () => supabase();

export const setupRealtimeConnection = () => supabase();
