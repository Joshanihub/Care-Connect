-- Verification script to check if views are properly configured
-- Run this after applying the migration to verify the fix

-- Check if views exist and their security settings
SELECT 
    schemaname,
    viewname,
    viewowner,
    definition
FROM pg_views 
WHERE viewname IN ('patient_dashboard_summary', 'doctor_dashboard_summary')
AND schemaname = 'public';

-- Check if views have security definer (this should return no rows after the fix)
SELECT 
    n.nspname AS schema_name,
    c.relname AS view_name,
    CASE 
        WHEN c.relkind = 'v' THEN 'VIEW'
        ELSE 'OTHER'
    END AS object_type
FROM pg_class c
JOIN pg_namespace n ON c.relnamespace = n.oid
WHERE c.relkind = 'v'
AND n.nspname = 'public'
AND c.relname IN ('patient_dashboard_summary', 'doctor_dashboard_summary')
AND EXISTS (
    SELECT 1 FROM pg_rewrite 
    WHERE ev_class = c.oid 
    AND ev_security_definer = true
);

-- Test that views respect RLS by checking permissions
-- This should show that authenticated users can select from views
SELECT 
    grantee,
    table_schema,
    table_name,
    privilege_type
FROM information_schema.role_table_grants
WHERE table_name IN ('patient_dashboard_summary', 'doctor_dashboard_summary')
AND table_schema = 'public';
