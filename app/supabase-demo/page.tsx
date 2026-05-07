import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

export default async function SupabaseDemoPage() {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: organizations, error } = await supabase
    .from('organizations')
    .select('id, name, type, subscription_plan')
    .limit(5)

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Supabase SSR Demo</h1>
      
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Organizations from Supabase</h2>
        
        {error ? (
          <div className="text-red-600">
            <p>Error fetching data: {error.message}</p>
            <p className="text-sm mt-2">Run the CareConnect baseline SQL before using live data pages.</p>
          </div>
        ) : organizations && organizations.length > 0 ? (
          <ul className="space-y-2">
            {organizations.map((organization: any) => (
              <li key={organization.id} className="flex items-center justify-between rounded border p-3">
                <span className="font-medium">{organization.name}</span>
                <span className="text-sm text-gray-500">{organization.type} · {organization.subscription_plan}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-gray-600">
            <p>No organizations found yet.</p>
            <p className="text-sm mt-2">Create an organization through onboarding or seed data.</p>
          </div>
        )}
      </div>

      <div className="mt-6 bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-2">Supabase Integration Status</h3>
        <div className="space-y-2 text-sm">
          <p>✅ Supabase SSR packages installed</p>
          <p>✅ Environment variables configured</p>
          <p>✅ Server-side client setup</p>
          <p>✅ Client-side browser client setup</p>
          <p>✅ Middleware for session management</p>
        </div>
      </div>
    </div>
  )
}
