import dynamic from 'next/dynamic'
import { Loader2 } from 'lucide-react'

// Loading component for dynamic imports
const LoadingFallback = () => (
  <div className="flex items-center justify-center p-8">
    <Loader2 className="h-6 w-6 animate-spin" />
  </div>
)

// Heavy dashboard components
export const DynamicAppointmentForm = dynamic(
  () => import('@/components/appointments/appointment-form').then(mod => ({ default: mod.AppointmentForm })),
  { 
    loading: LoadingFallback,
    ssr: false 
  }
)

export const DynamicAppointmentList = dynamic(
  () => import('@/components/appointments/appointment-list').then(mod => ({ default: mod.AppointmentList })),
  { 
    loading: LoadingFallback,
    ssr: false 
  }
)

export const DynamicLabOrderForm = dynamic(
  () => import('@/components/lab/lab-order-form').then(mod => ({ default: mod.LabOrderForm })),
  { 
    loading: LoadingFallback,
    ssr: false 
  }
)

export const DynamicLabOrderList = dynamic(
  () => import('@/components/lab/lab-order-list').then(mod => ({ default: mod.LabOrderList })),
  { 
    loading: LoadingFallback,
    ssr: false 
  }
)

// Medical components
export const DynamicClinicalDecisionSupport = dynamic(
  () => import('@/components/medical/clinical-decision-support').then(mod => ({ default: mod.ClinicalDecisionSupport })),
  { 
    loading: LoadingFallback,
    ssr: false 
  }
)

export const DynamicEmergencyHubCard = dynamic(
  () => import('@/components/medical/emergency-hub-card').then(mod => ({ default: mod.EmergencyHubCard })),
  { 
    loading: LoadingFallback,
    ssr: false 
  }
)

// Analytics components
export const DynamicAnalyticsDashboard = dynamic(
  () => import('@/components/analytics/dashboard').then(mod => ({ default: mod.AnalyticsDashboard })),
  { 
    loading: LoadingFallback,
    ssr: false 
  }
)

// Map components
export const DynamicClinicMap = dynamic(
  () => import('@/components/medical/clinic-map').then(mod => ({ default: mod.ClinicMap })),
  { 
    loading: LoadingFallback,
    ssr: false 
  }
)

// Command center
export const DynamicCommandCenter = dynamic(
  () => import('@/components/command-center').then(mod => ({ default: mod.CommandCenter })),
  { 
    loading: LoadingFallback,
    ssr: false 
  }
)
