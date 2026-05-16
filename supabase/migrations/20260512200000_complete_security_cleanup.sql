-- Complete cleanup of all security issues
-- This migration ensures no views expose auth.users data inappropriately

-- First, check and drop any remaining problematic views
DO $$
DECLARE
    view_record RECORD;
BEGIN
    -- Drop all views that might be causing security issues
    FOR view_record IN 
        SELECT table_name 
        FROM information_schema.views 
        WHERE table_schema = 'public' 
        AND table_name IN ('admin_user_management', 'current_user_profile', 'user_emails_view')
    LOOP
        EXECUTE format('DROP VIEW IF EXISTS public.%I CASCADE', view_record.table_name);
        RAISE NOTICE 'Dropped view: %', view_record.table_name;
    END LOOP;
END $$;

-- Create a simple, secure function for getting user information
CREATE OR REPLACE FUNCTION public.get_secure_user_info()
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
    -- Users can only see their own information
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

-- Create a simple view that only shows current user's info
CREATE VIEW public.my_profile AS
SELECT * FROM public.get_secure_user_info();

-- Grant permissions only to authenticated users
GRANT SELECT ON public.my_profile TO authenticated;
GRANT SELECT ON public.my_profile TO service_role;
GRANT EXECUTE ON FUNCTION public.get_secure_user_info() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_secure_user_info() TO service_role;

-- Explicitly deny anon access
REVOKE ALL ON public.my_profile FROM anon;
REVOKE ALL ON FUNCTION public.get_secure_user_info() FROM anon;

-- Add comment
COMMENT ON VIEW public.my_profile IS 'Secure view showing only the current user''s own profile information.';
COMMENT ON FUNCTION public.get_secure_user_info() IS 'Secure function to retrieve current user''s profile information only.';
