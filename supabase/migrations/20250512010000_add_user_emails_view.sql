-- Add user emails view for easy access to user emails with profile information
-- This migration creates a permanent view to access user emails without running queries each time

-- Create or replace the view for user emails with security invoker
CREATE OR REPLACE VIEW public.user_emails_view AS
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
WITH SECURITY INVOKER;

-- Grant appropriate permissions to the view (no anon access for security)
GRANT SELECT ON public.user_emails_view TO authenticated;
GRANT SELECT ON public.user_emails_view TO service_role;
