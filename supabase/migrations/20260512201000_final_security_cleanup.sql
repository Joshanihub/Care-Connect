-- Final cleanup to remove all problematic views and ensure security
-- This migration removes any remaining SECURITY DEFINER views

-- Drop all views that might have SECURITY DEFINER
DO $$
DECLARE
    view_record RECORD;
BEGIN
    FOR view_record IN 
        SELECT table_name 
        FROM information_schema.views 
        WHERE table_schema = 'public' 
        AND table_name IN ('admin_user_management', 'current_user_profile', 'my_profile', 'user_emails_view')
    LOOP
        EXECUTE format('DROP VIEW IF EXISTS public.%I CASCADE', view_record.table_name);
        RAISE NOTICE 'Dropped view: %', view_record.table_name;
    END LOOP;
END $$;

-- Keep only the secure function
CREATE OR REPLACE FUNCTION public.get_my_profile()
RETURNS TABLE (
    user_id uuid,
    email text,
    role text,
    first_name text,
    last_name text,
    phone text,
    is_verified boolean,
    onboarding_completed boolean,
    organization_name text,
    organization_type text,
    organization_id uuid
)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
    SELECT 
        u.id as user_id,
        u.email,
        p.role,
        p.first_name,
        p.last_name,
        p.phone,
        p.is_verified,
        p.onboarding_completed,
        o.name as organization_name,
        o.type as organization_type,
        o.id as organization_id
    FROM auth.users u
    LEFT JOIN public.profiles p ON u.id = p.id
    LEFT JOIN public.organizations o ON p.organization_id = o.id
    WHERE u.id = auth.uid();
$$;

-- Create a simple view without any security definer issues
CREATE VIEW public.user_profile AS
SELECT * FROM public.get_my_profile();

-- Grant permissions
GRANT SELECT ON public.user_profile TO authenticated;
GRANT SELECT ON public.user_profile TO service_role;
GRANT EXECUTE ON FUNCTION public.get_my_profile() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_profile() TO service_role;

-- Explicitly deny anon access
REVOKE ALL ON public.user_profile FROM anon;
REVOKE ALL ON FUNCTION public.get_my_profile() FROM anon;

-- Add security comment
COMMENT ON VIEW public.user_profile IS 'Secure view for current user profile only. No SECURITY DEFINER.';
COMMENT ON FUNCTION public.get_my_profile() IS 'Secure function to get current user profile information.';
