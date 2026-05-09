-- Explicit Security Invoker Fix for Dashboard Views
-- This migration explicitly sets views to SECURITY INVOKER to ensure RLS compliance

-- Drop existing views
DROP VIEW IF EXISTS public.patient_dashboard_summary CASCADE;
DROP VIEW IF EXISTS public.doctor_dashboard_summary CASCADE;

-- Recreate patient dashboard summary view with explicit SECURITY INVOKER
CREATE OR REPLACE VIEW public.patient_dashboard_summary
WITH (security_invoker = true) AS
SELECT 
  p.id as patient_id,
  p.first_name,
  p.last_name,
  p.organization_id,
  COUNT(DISTINCT a.id) as total_appointments,
  COUNT(DISTINCT CASE WHEN a.scheduled_at >= now() - interval '30 days' THEN a.id END) as recent_appointments,
  COUNT(DISTINCT pr.id) as active_prescriptions,
  COUNT(DISTINCT mr.id) as total_medical_records,
  COUNT(DISTINCT vs.id) as total_vital_signs,
  MAX(vs.recorded_at) as latest_vital_date,
  MAX(a.scheduled_at) as latest_appointment_date
FROM public.profiles p
LEFT JOIN public.appointments a ON p.id = a.patient_id
LEFT JOIN public.prescriptions pr ON p.id = pr.patient_id AND pr.status = 'active'
LEFT JOIN public.medical_records mr ON p.id = mr.patient_id
LEFT JOIN public.vital_signs vs ON p.id = vs.patient_id
WHERE p.role = 'patient'
GROUP BY p.id, p.first_name, p.last_name, p.organization_id;

-- Recreate doctor dashboard summary view with explicit SECURITY INVOKER
CREATE OR REPLACE VIEW public.doctor_dashboard_summary
WITH (security_invoker = true) AS
SELECT 
  p.id as doctor_id,
  p.first_name,
  p.last_name,
  p.organization_id,
  COUNT(DISTINCT a.id) as total_appointments,
  COUNT(DISTINCT CASE WHEN a.scheduled_at >= now() - interval '30 days' THEN a.id END) as recent_appointments,
  COUNT(DISTINCT CASE WHEN a.scheduled_at >= now() THEN a.id END) as upcoming_appointments,
  COUNT(DISTINCT pr.id) as total_prescriptions,
  COUNT(DISTINCT lo.id) as total_lab_orders,
  COUNT(DISTINCT mr.id) as total_medical_records
FROM public.profiles p
LEFT JOIN public.appointments a ON p.id = a.doctor_id
LEFT JOIN public.prescriptions pr ON p.id = pr.doctor_id
LEFT JOIN public.lab_orders lo ON p.id = lo.doctor_id
LEFT JOIN public.medical_records mr ON p.id = mr.doctor_id
WHERE p.role = 'doctor'
GROUP BY p.id, p.first_name, p.last_name, p.organization_id;

-- Re-grant permissions
GRANT SELECT ON public.patient_dashboard_summary TO authenticated;
GRANT SELECT ON public.doctor_dashboard_summary TO authenticated;

-- Add explicit comments
COMMENT ON VIEW public.patient_dashboard_summary IS 'Patient dashboard summary - SECURITY INVOKER enforced for RLS compliance';
COMMENT ON VIEW public.doctor_dashboard_summary IS 'Doctor dashboard summary - SECURITY INVOKER enforced for RLS compliance';
