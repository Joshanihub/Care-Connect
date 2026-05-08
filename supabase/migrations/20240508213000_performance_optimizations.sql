-- Performance optimizations for CareConnect
-- This migration adds caching tables and optimizations to support the new performance features

-- Create search cache table for API response caching
CREATE TABLE public.search_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cache_key text NOT NULL UNIQUE,
  query text NOT NULL,
  proximity text,
  results jsonb NOT NULL,
  timestamp timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '5 minutes')
);

-- Add indexes for better performance
CREATE INDEX idx_search_cache_key ON public.search_cache(cache_key);
CREATE INDEX idx_search_cache_expires_at ON public.search_cache(expires_at);

-- Enable RLS for search cache
ALTER TABLE public.search_cache ENABLE ROW LEVEL SECURITY;

-- RLS policies for search cache
CREATE POLICY "search_cache_select" ON public.search_cache
  FOR SELECT USING (true);

CREATE POLICY "search_cache_insert" ON public.search_cache
  FOR INSERT WITH CHECK (true);

CREATE POLICY "search_cache_update" ON public.search_cache
  FOR UPDATE USING (true);

CREATE POLICY "search_cache_delete" ON public.search_cache
  FOR DELETE USING (true);

-- Function to clean up expired cache entries
CREATE OR REPLACE FUNCTION public.cleanup_expired_cache()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM public.search_cache WHERE expires_at < now();
END;
$$;

-- Optimize existing tables with better indexes
CREATE INDEX IF NOT EXISTS idx_appointments_patient_scheduled ON public.appointments(patient_id, scheduled_at DESC);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_scheduled ON public.appointments(doctor_id, scheduled_at DESC);
CREATE INDEX IF NOT EXISTS idx_appointments_status_scheduled ON public.appointments(status, scheduled_at DESC);

CREATE INDEX IF NOT EXISTS idx_prescriptions_patient_status ON public.prescriptions(patient_id, status);
CREATE INDEX IF NOT EXISTS idx_prescriptions_valid_until ON public.prescriptions(valid_until DESC);

CREATE INDEX IF NOT EXISTS idx_medical_records_patient_created ON public.medical_records(patient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_medical_records_patient_updated ON public.medical_records(patient_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_vital_signs_patient_recorded ON public.vital_signs(patient_id, recorded_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_user_created ON public.notifications(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, read_at);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_created ON public.ai_conversations(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_payments_organization_created ON public.payments(organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_patient_status ON public.payments(patient_id, status);

CREATE INDEX IF NOT EXISTS idx_lab_orders_patient_created ON public.lab_orders(patient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lab_orders_doctor_created ON public.lab_orders(doctor_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_profiles_organization_role ON public.profiles(organization_id, role);
CREATE INDEX IF NOT EXISTS idx_profiles_role_verified ON public.profiles(role, is_verified);

-- Add performance monitoring columns to key tables
ALTER TABLE public.appointments 
ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now(),
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

ALTER TABLE public.prescriptions 
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

ALTER TABLE public.medical_records 
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

ALTER TABLE public.vital_signs 
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Add triggers for automatic updated_at timestamps
DROP TRIGGER IF EXISTS handle_appointments_updated_at ON public.appointments;
CREATE TRIGGER handle_appointments_updated_at
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS handle_prescriptions_updated_at ON public.prescriptions;
CREATE TRIGGER handle_prescriptions_updated_at
  BEFORE UPDATE ON public.prescriptions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS handle_medical_records_updated_at ON public.medical_records;
CREATE TRIGGER handle_medical_records_updated_at
  BEFORE UPDATE ON public.medical_records
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS handle_vital_signs_updated_at ON public.vital_signs;
CREATE TRIGGER handle_vital_signs_updated_at
  BEFORE UPDATE ON public.vital_signs
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Create a view for optimized dashboard queries
CREATE OR REPLACE VIEW public.patient_dashboard_summary AS
SELECT 
  p.id as patient_id,
  p.first_name,
  p.last_name,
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
GROUP BY p.id, p.first_name, p.last_name;

-- Create a view for doctor dashboard queries
CREATE OR REPLACE VIEW public.doctor_dashboard_summary AS
SELECT 
  p.id as doctor_id,
  p.first_name,
  p.last_name,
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
GROUP BY p.id, p.first_name, p.last_name;

-- Enable RLS for the views
ALTER TABLE public.patient_dashboard_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_dashboard_summary ENABLE ROW LEVEL SECURITY;

-- RLS policies for dashboard views
CREATE POLICY "patient_dashboard_summary_select" ON public.patient_dashboard_summary
  FOR SELECT USING (
    auth.uid() = patient_id OR 
    public.is_org_admin(organization_id) OR
    public.current_role() IN ('admin', 'superadmin')
  );

CREATE POLICY "doctor_dashboard_summary_select" ON public.doctor_dashboard_summary
  FOR SELECT USING (
    auth.uid() = doctor_id OR 
    public.is_org_admin(organization_id) OR
    public.current_role() IN ('admin', 'superadmin')
  );

-- Grant necessary permissions
GRANT SELECT ON public.search_cache TO authenticated;
GRANT SELECT ON public.patient_dashboard_summary TO authenticated;
GRANT SELECT ON public.doctor_dashboard_summary TO authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_expired_cache TO authenticated;

-- Insert initial cache configuration
INSERT INTO public.search_cache (cache_key, query, results, expires_at) VALUES 
('config:cache_ttl', 'cache_configuration', '{"ttl_minutes": 5, "max_entries": 1000}', now() + interval '1 day')
ON CONFLICT (cache_key) DO UPDATE SET 
  results = EXCLUDED.results,
  expires_at = EXCLUDED.expires_at,
  timestamp = now();
