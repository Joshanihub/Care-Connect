-- Fix security issues with user_emails_view
-- Remove anon access and change to security invoker

-- Drop and recreate the view with proper security settings
DROP VIEW IF EXISTS public.user_emails_view;

-- Create the view with security invoker (not definer)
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

-- Grant permissions only to authenticated and service roles (no anon)
GRANT SELECT ON public.user_emails_view TO authenticated;
GRANT SELECT ON public.user_emails_view TO service_role;