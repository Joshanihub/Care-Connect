-- Complete security fix for user_emails_view
-- This migration addresses both security issues:
-- 1. Exposed Auth Users - Restricts access to appropriate roles only
-- 2. Security Definer View - Ensures proper security context

-- First, completely remove the problematic view
DROP VIEW IF EXISTS public.user_emails_view;

-- Create a secure function-based approach instead of a public view
-- This function will only return user information that the current user is authorized to see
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
        OR
        -- User can see specific info if it's their own
        (target_user_id IS NOT NULL AND u.id = target_user_id AND u.id = auth.uid())
        OR
        -- Platform admins can see anyone
        (public.is_platform_admin() AND (target_user_id IS NULL OR u.id = target_user_id))
        OR
        -- Org admins can see their org members
        (public.is_org_admin(o.id) AND p.organization_id = public.current_organization_id() AND (target_user_id IS NULL OR u.id = target_user_id))
$$;

-- Create a secure view that uses the function with current user context
-- This view will only show the current user's own information
CREATE OR REPLACE VIEW public.current_user_profile AS
SELECT * FROM public.get_user_profile_info(auth.uid());

-- Grant appropriate permissions
GRANT SELECT ON public.current_user_profile TO authenticated;
GRANT SELECT ON public.current_user_profile TO service_role;

-- Explicitly deny anon access
REVOKE ALL ON public.current_user_profile FROM anon;

-- Grant execute permission on the function
GRANT EXECUTE ON FUNCTION public.get_user_profile_info(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_profile_info(uuid) TO service_role;

-- Create admin-only view for user management (if needed)
CREATE OR REPLACE VIEW public.admin_user_management AS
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
WHERE public.is_platform_admin() OR public.is_org_admin(o.id);

-- Grant admin view permissions only to service role and authenticated (RLS will filter)
GRANT SELECT ON public.admin_user_management TO service_role;
GRANT SELECT ON public.admin_user_management TO authenticated;
REVOKE ALL ON public.admin_user_management FROM anon;

-- Add comment explaining the security approach
COMMENT ON VIEW public.current_user_profile IS 'Secure view showing only current user''s profile information. Replaces the insecure user_emails_view.';
COMMENT ON VIEW public.admin_user_management IS 'Admin-only view for user management. Access controlled by RLS policies.';
COMMENT ON FUNCTION public.get_user_profile_info(uuid) IS 'Secure function to retrieve user profile information with proper authorization checks.';
