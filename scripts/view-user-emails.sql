-- Script to view user emails with their profile information
-- Run this in Supabase SQL Editor to see all users and their emails

-- Basic query to see all users with their emails and basic profile info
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
    o.type as organization_type
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
LEFT JOIN public.organizations o ON p.organization_id = o.id
ORDER BY u.created_at DESC;

-- Alternative query to see users by role
SELECT 
    p.role,
    COUNT(*) as user_count,
    STRING_AGG(u.email, ', ' ORDER BY u.email) as emails
FROM auth.users u
JOIN public.profiles p ON u.id = p.id
GROUP BY p.role
ORDER BY p.role;

-- Query to see unverified users
SELECT 
    u.id,
    u.email,
    u.created_at,
    p.first_name,
    p.last_name,
    p.role,
    o.name as organization
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
LEFT JOIN public.organizations o ON p.organization_id = o.id
WHERE u.email_confirmed_at IS NULL
ORDER BY u.created_at DESC;

-- Query to see users who haven't completed onboarding
SELECT 
    u.id,
    u.email,
    u.created_at,
    p.first_name,
    p.last_name,
    p.role,
    p.onboarding_completed,
    o.name as organization
FROM auth.users u
JOIN public.profiles p ON u.id = p.id
LEFT JOIN public.organizations o ON p.organization_id = o.id
WHERE p.onboarding_completed = false
ORDER BY u.created_at DESC;

-- Query to search for a specific email (replace 'example@email.com' with the email you're looking for)
SELECT 
    u.id,
    u.email,
    u.email_confirmed_at,
    u.created_at,
    u.last_sign_in_at,
    p.role,
    p.first_name,
    p.last_name,
    p.phone,
    p.is_verified,
    o.name as organization_name
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
LEFT JOIN public.organizations o ON p.organization_id = o.id
WHERE u.email = 'example@email.com';
