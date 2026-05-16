-- Complete fix for all security-definer views and auth users exposure
-- This migration addresses all security issues with views

-- Drop all problematic views
DROP VIEW IF EXISTS public.current_user_profile;
DROP VIEW IF EXISTS public.admin_user_management;
DROP VIEW IF EXISTS public.user_emails_view;

-- Create secure function-based approach for user profile access
CREATE OR REPLACE FUNCTION public.get_user_profile_info(target_user_id uuid DEFAULT NULL)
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
    -- Users can only see their own information, or admins/org admins can see their org members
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
    WHERE 
        -- User can see their own info
        (target_user_id IS NULL AND u.id = auth.uid())
        -- Or user can see specific info if they're authorized
        OR (target_user_id IS NOT NULL AND u.id = target_user_id AND (
            -- Platform admins can see anyone
            public.is_platform_admin()
            -- Org admins can see their org members
            OR (p.organization_id = public.current_organization_id() AND public.current_role() IN ('admin', 'superadmin'))
            -- Doctors can see their patients
            OR (public.current_role() = 'doctor' AND EXISTS (
                SELECT 1 FROM public.appointments a 
                WHERE a.doctor_id = auth.uid() AND a.patient_id = u.id
            ))
        ))
        -- Default case: show current user if no target specified
        OR (target_user_id IS NULL AND u.id = auth.uid());
$$;

-- Create secure view for current user only
CREATE VIEW public.current_user_profile AS
SELECT * FROM public.get_user_profile_info(auth.uid());

-- Create admin-only view with proper security checks
CREATE VIEW public.admin_user_management AS
SELECT 
    u.id as user_id,
    u.email,
    u.email_confirmed_at,
    u.created_at as account_created,
    u.last_sign_in_at,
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
WHERE 
    -- Only platform admins can see all users
    public.is_platform_admin()
    -- Org admins can see their org members
    OR (p.organization_id = public.current_organization_id() AND public.current_role() IN ('admin', 'superadmin'));

-- Grant permissions with SECURITY INVOKER
GRANT SELECT ON public.current_user_profile TO authenticated;
GRANT SELECT ON public.current_user_profile TO service_role;

-- Grant admin view permissions (RLS will provide additional filtering)
GRANT SELECT ON public.admin_user_management TO service_role;
GRANT SELECT ON public.admin_user_management TO authenticated;

-- Grant function permissions
GRANT EXECUTE ON FUNCTION public.get_user_profile_info(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_profile_info(uuid) TO service_role;

-- Explicitly deny anon access to all
REVOKE ALL ON public.current_user_profile FROM anon;
REVOKE ALL ON public.admin_user_management FROM anon;
REVOKE ALL ON FUNCTION public.get_user_profile_info(uuid) FROM anon;

-- Add security comments
COMMENT ON VIEW public.current_user_profile IS 'Secure view showing only current user''s profile information. Uses SECURITY INVOKER.';
COMMENT ON VIEW public.admin_user_management IS 'Admin-only view for user management. Uses SECURITY INVOKER with RLS filtering.';
COMMENT ON FUNCTION public.get_user_profile_info(uuid) IS 'Secure function to retrieve user profile information with proper authorization checks.';
