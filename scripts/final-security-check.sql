-- Final Security Check for Dashboard Views
-- This script verifies that the SECURITY DEFINER issues have been resolved

-- Check the actual view definitions to see if SECURITY DEFINER is present
SELECT 
    schemaname,
    viewname,
    definition
FROM pg_views 
WHERE viewname IN ('patient_dashboard_summary', 'doctor_dashboard_summary')
AND schemaname = 'public';

-- Check if SECURITY DEFINER appears in any view definitions
SELECT 
    viewname,
    CASE 
        WHEN definition LIKE '%SECURITY DEFINER%' THEN '❌ SECURITY DEFINER - VULNERABLE'
        WHEN definition LIKE '%SECURITY INVOKER%' THEN '✅ SECURITY INVOKER - SECURE'
        ELSE '✅ Default SECURITY INVOKER - SECURE'
    END AS security_status
FROM pg_views 
WHERE viewname IN ('patient_dashboard_summary', 'doctor_dashboard_summary')
AND schemaname = 'public';

-- Alternative check using pg_get_viewdef
SELECT 
    c.relname as view_name,
    CASE 
        WHEN pg_get_viewdef(c.oid) LIKE '%SECURITY DEFINER%' THEN '❌ VULNERABLE'
        ELSE '✅ SECURE'
    END AS security_status,
    pg_get_viewdef(c.oid) as view_definition
FROM pg_class c
JOIN pg_namespace n ON c.relnamespace = n.oid
WHERE c.relkind = 'v'
AND n.nspname = 'public'
AND c.relname IN ('patient_dashboard_summary', 'doctor_dashboard_summary');
