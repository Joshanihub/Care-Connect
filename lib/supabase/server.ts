import { createServerClient } from "@supabase/ssr";
import { Database } from '@/types/database';
import { cookies } from 'next/headers';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const createClient = async () => {
  const cookieStore = await cookies();
  
  return createServerClient<Database>(
    supabaseUrl!,
    supabaseKey!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => 
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        flowType: 'pkce'
      },
      db: {
        schema: 'public'
      },
      global: {
        headers: {
          'x-application-name': 'careconnect-server',
          'x-connection-pool': 'persistent',
          'x-server-timestamp': new Date().toISOString()
        },
        // Enhanced fetch with connection pooling for server-side
        fetch: (url, options = {}) => {
          const defaultOptions: RequestInit = {
            signal: AbortSignal.timeout(60000), // 60 second timeout for server
            keepalive: true
          };
          
          const mergedOptions: RequestInit = {
            ...defaultOptions,
            ...options,
            headers: {
              ...(defaultOptions.headers as Record<string, string>),
              ...(options.headers as Record<string, string>),
              'x-server-request': 'true'
            },
          };
          
          return fetch(url, mergedOptions);
        }
      }
    },
  );
};

export const supabaseServer = async () => {
  return await createClient();
};
