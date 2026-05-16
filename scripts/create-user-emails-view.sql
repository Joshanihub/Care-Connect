-- Create a permanent view to easily access user emails with profile information
-- Run this once in Supabase SQL Editor to create the view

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
LEFT JOIN public.organizations o ON p.organization_id = o.id;

-- Grant access to the view (adjust permissions as needed)
GRANT SELECT ON public.user_emails_view TO authenticated;
GRANT SELECT ON public.user_emails_view TO service_role;

-- Now you can simply query the view anytime:
-- SELECT * FROM public.user_emails_view;
-- SELECT * FROM public.user_emails_view WHERE role = 'doctor';
-- SELECT * FROM public.user_emails_view WHERE email_confirmed_at IS NULL;
