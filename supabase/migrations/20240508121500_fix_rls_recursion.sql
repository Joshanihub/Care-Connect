-- Fix RLS recursion by making helper functions security definer.
-- This prevents the functions from triggering RLS on the tables they query.

create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    nullif(auth.jwt() ->> 'role', ''),
    (select role from public.profiles where id = auth.uid()),
    ''
  )
$$;

create or replace function public.current_organization_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    nullif(auth.jwt() ->> 'organization_id', '')::uuid,
    (select organization_id from public.profiles where id = auth.uid())
  )
$$;
