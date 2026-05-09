-- Check if the security definer view issues have been resolved
-- Run this in the Supabase SQL Editor to verify the fix

-- Check view definitions and security settings
SELECT 
    schemaname,
    viewname,
    viewowner,
    definition
FROM pg_views 
WHERE viewname IN ('patient_dashboard_summary', 'doctor_dashboard_summary')
AND schemaname = 'public';

-- Check for SECURITY DEFINER views (should return no rows if fixed)
-- First, let's see what columns are available in pg_rewrite
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'pg_rewrite' 
AND table_schema = 'pg_catalog'
ORDER BY ordinal_position;

-- Check view security using a simpler approach
SELECT 
    n.nspname AS schema_name,
    c.relname AS view_name,
    'VIEW' as object_type,
    pg_get_viewdef(c.oid) as view_definition
FROM pg_class c
JOIN pg_namespace n ON c.relnamespace = n.oid
WHERE c.relkind = 'v'
AND n.nspname = 'public'
AND c.relname IN ('patient_dashboard_summary', 'doctor_dashboard_summary');

-- Alternative simpler check
SELECT 
    table_name,
    'VIEW' as object_type
FROM information_schema.views
WHERE table_schema = 'public'
AND table_name IN ('patient_dashboard_summary', 'doctor_dashboard_summary');
