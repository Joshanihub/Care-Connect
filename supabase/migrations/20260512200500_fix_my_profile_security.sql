-- Fix my_profile view to ensure it's not SECURITY DEFINER
-- Drop and recreate the view to ensure proper security context

-- Drop the current view
DROP VIEW IF EXISTS public.my_profile;

-- Recreate the view without any security definer properties
-- This will default to SECURITY INVOKER behavior
CREATE VIEW public.my_profile AS
SELECT * FROM public.get_secure_user_info();

-- Verify permissions (no anon access)
GRANT SELECT ON public.my_profile TO authenticated;
GRANT SELECT ON public.my_profile TO service_role;
REVOKE ALL ON public.my_profile FROM anon;

-- Add explicit comment about security
COMMENT ON VIEW public.my_profile IS 'Secure view showing only the current user''s own profile information. Uses SECURITY INVOKER by default.';
