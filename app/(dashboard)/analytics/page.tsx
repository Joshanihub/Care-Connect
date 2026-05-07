'use client'

import { AnalyticsDashboard } from '@/components/analytics/dashboard'
import { useAuth } from '@/contexts/auth-context'

export default function AnalyticsPage() {
  const { profile } = useAuth()

  return (
    <div className="space-y-6 p-6">
      <AnalyticsDashboard userRole={profile?.role} />
    </div>
  )
}
