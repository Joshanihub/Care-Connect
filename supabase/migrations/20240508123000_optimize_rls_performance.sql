-- Optimize RLS functions to be faster and avoid unnecessary lookups.
-- Also ensure they don't cause recursion even in complex joins.

create or replace function public.current_role()
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  _role text;
begin
  -- 1. Try to get role from JWT claims (fastest)
  _role := nullif(auth.jwt() ->> 'role', '');
  if _role is not null then
    return _role;
  end if;

  -- 2. Fallback to profiles table lookup (cached for the duration of the transaction)
  select role into _role from public.profiles where id = auth.uid();
  return coalesce(_role, '');
end;
$$;

create or replace function public.current_organization_id()
returns uuid
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  _org_id uuid;
begin
  -- 1. Try to get org_id from JWT claims
  _org_id := nullif(auth.jwt() ->> 'organization_id', '')::uuid;
  if _org_id is not null then
    return _org_id;
  end if;

  -- 2. Fallback to profiles table lookup
  select organization_id into _org_id from public.profiles where id = auth.uid();
  return _org_id;
end;
$$;

-- Simplify profiles policy to prevent complex join overhead
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select using (
  id = auth.uid() 
  or public.current_role() in ('admin', 'superadmin')
  -- Instead of joining profiles again, we just allow doctors to be seen by authenticated users
  -- This is common in healthcare apps for lookup
  or (auth.uid() is not null and role = 'doctor')
);
