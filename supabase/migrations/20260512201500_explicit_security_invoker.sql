-- Explicitly set SECURITY INVOKER for user_profile view
-- This migration ensures the view is not SECURITY DEFINER

-- Drop the current view
DROP VIEW IF EXISTS public.user_profile;

-- Recreate the view with explicit SECURITY INVOKER
CREATE OR REPLACE VIEW public.user_profile
WITH (security_invoker = true)
AS
SELECT * FROM public.get_my_profile();

-- Grant permissions
GRANT SELECT ON public.user_profile TO authenticated;
GRANT SELECT ON public.user_profile TO service_role;
REVOKE ALL ON public.user_profile FROM anon;

-- Add explicit security comment
COMMENT ON VIEW public.user_profile IS 'Secure view with explicit SECURITY INVOKER setting.';
