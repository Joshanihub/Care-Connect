import { createBrowserClient } from "@supabase/ssr";
import { Database } from '@/types/database';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// Optimized client with connection pooling and performance settings
export const createClient = () =>
  createBrowserClient<Database>(
    supabaseUrl!,
    supabaseKey!,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      },
      db: {
        schema: 'public'
      },
      global: {
        headers: {
          'x-application-name': 'careconnect'
        }
      }
    }
  ) as any;

// Singleton instance for client-side usage
let clientInstance: ReturnType<typeof createClient> | null = null;

export const supabase = () => {
  if (!clientInstance) {
    clientInstance = createClient();
  }
  return clientInstance;
};

