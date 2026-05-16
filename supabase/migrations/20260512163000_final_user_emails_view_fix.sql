-- Final fix for user_emails_view security issues
-- Ensure no anon access and proper security settings

-- First, revoke all permissions
REVOKE ALL ON public.user_emails_view FROM anon;
REVOKE ALL ON public.user_emails_view FROM authenticated;
REVOKE ALL ON public.user_emails_view FROM service_role;

-- Drop and recreate the view
DROP VIEW IF EXISTS public.user_emails_view;

-- Create the view without any security definer/invoker (defaults to invoker)
CREATE VIEW public.user_emails_view AS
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
LEFT JOIN public.organizations o ON p.organization_id = o.id;

-- Grant permissions only to authenticated and service roles
GRANT SELECT ON public.user_emails_view TO authenticated;
GRANT SELECT ON public.user_emails_view TO service_role;

-- Explicitly deny anon access
REVOKE ALL ON public.user_emails_view FROM anon;
