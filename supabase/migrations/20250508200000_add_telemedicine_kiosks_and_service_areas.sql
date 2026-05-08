-- Add telemedicine kiosks and home visit service areas tables

-- Telemedicine Kiosks table
create table if not exists public.telemedicine_kiosks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete set null,
  name text not null,
  address text not null,
  location geometry(Point, 4326) not null,
  phone text,
  operating_hours jsonb not null default '{}',
  status text not null default 'available' check (status in ('available','busy','maintenance','offline')),
  features text[] default '{}',
  booking_required boolean not null default false,
  supported_languages text[] default '{}',
  accessibility_features text[] default '{}',
  next_available_time timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Home Visit Service Areas table
create table if not exists public.home_visit_service_areas (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete set null,
  name text not null,
  postal_codes text[] not null default '{}',
  coverage_area geometry(Polygon, 4326) not null,
  coverage_level text not null default 'limited' check (coverage_level in ('full','partial','limited','none')),
  response_time text not null,
  services text[] not null default '{}',
  providers_count int not null default 0,
  operating_hours text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Home Visit Requests table
create table if not exists public.home_visit_requests (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.patients(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete set null,
  service_area_id uuid references public.home_visit_service_areas(id) on delete set null,
  address text not null,
  postal_code text,
  urgency_level text not null default 'routine' check (urgency_level in ('routine','urgent','emergency')),
  service_type text not null default 'general' check (service_type in ('general','pediatric','elderly','chronic','post-op')),
  notes text,
  status text not null default 'pending' check (status in ('pending','confirmed','assigned','in_progress','completed','cancelled')),
  provider_id uuid references public.profiles(id) on delete set null,
  estimated_arrival timestamptz,
  actual_arrival timestamptz,
  estimated_completion timestamptz,
  actual_completion timestamptz,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create indexes
create index if not exists telemedicine_kiosks_org_idx on public.telemedicine_kiosks (organization_id);
create index if not exists telemedicine_kiosks_location_gist_idx on public.telemedicine_kiosks using gist (location);
create index if not exists telemedicine_kiosks_status_idx on public.telemedicine_kiosks (status, is_active);
create index if not exists home_visit_service_areas_org_idx on public.home_visit_service_areas (organization_id);
create index if not exists home_visit_service_areas_coverage_gist_idx on public.home_visit_service_areas using gist (coverage_area);
create index if not exists home_visit_requests_patient_idx on public.home_visit_requests (patient_id, created_at desc);
create index if not exists home_visit_requests_status_idx on public.home_visit_requests (status, created_at desc);

-- Enable RLS
alter table public.telemedicine_kiosks enable row level security;
alter table public.home_visit_service_areas enable row level security;
alter table public.home_visit_requests enable row level security;

-- Drop existing policies for idempotent execution
do $$
declare
  r record;
begin
  for r in (
    select policyname, tablename 
    from pg_policies 
    where schemaname = 'public' 
    and tablename in ('telemedicine_kiosks','home_visit_service_areas','home_visit_requests')
  ) loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- Create RLS policies
create policy telemedicine_kiosks_select on public.telemedicine_kiosks for select using (
  is_active or organization_id = public.current_organization_id() or public.is_platform_admin()
);
create policy telemedicine_kiosks_insert on public.telemedicine_kiosks for insert with check (
  public.is_org_admin(organization_id) or public.is_platform_admin()
);
create policy telemedicine_kiosks_update on public.telemedicine_kiosks for update using (
  public.is_org_admin(organization_id) or public.is_platform_admin()
) with check (public.is_org_admin(organization_id) or public.is_platform_admin());
create policy telemedicine_kiosks_delete on public.telemedicine_kiosks for delete using (
  public.is_org_admin(organization_id) or public.is_platform_admin()
);

create policy home_visit_service_areas_select on public.home_visit_service_areas for select using (
  is_active or organization_id = public.current_organization_id() or public.is_platform_admin()
);
create policy home_visit_service_areas_insert on public.home_visit_service_areas for insert with check (
  public.is_org_admin(organization_id) or public.is_platform_admin()
);
create policy home_visit_service_areas_update on public.home_visit_service_areas for update using (
  public.is_org_admin(organization_id) or public.is_platform_admin()
) with check (public.is_org_admin(organization_id) or public.is_platform_admin());
create policy home_visit_service_areas_delete on public.home_visit_service_areas for delete using (
  public.is_org_admin(organization_id) or public.is_platform_admin()
);

create policy home_visit_requests_select on public.home_visit_requests for select using (
  patient_id = auth.uid() or organization_id = public.current_organization_id() or public.is_platform_admin()
);
create policy home_visit_requests_insert on public.home_visit_requests for insert with check (
  patient_id = auth.uid() or public.is_org_admin(organization_id)
);
create policy home_visit_requests_update on public.home_visit_requests for update using (
  patient_id = auth.uid() or public.is_org_admin(organization_id) or public.is_platform_admin()
) with check (
  patient_id = auth.uid() or public.is_org_admin(organization_id) or public.is_platform_admin()
);
create policy home_visit_requests_delete on public.home_visit_requests for delete using (
  public.is_org_admin(organization_id) or public.is_platform_admin()
);

-- Create triggers for updated_at
do $$
begin
  execute 'drop trigger if exists set_telemedicine_kiosks_updated_at on public.telemedicine_kiosks';
  execute 'create trigger set_telemedicine_kiosks_updated_at before update on public.telemedicine_kiosks for each row execute function public.set_updated_at()';
  
  execute 'drop trigger if exists set_home_visit_service_areas_updated_at on public.home_visit_service_areas';
  execute 'create trigger set_home_visit_service_areas_updated_at before update on public.home_visit_service_areas for each row execute function public.set_updated_at()';
  
  execute 'drop trigger if exists set_home_visit_requests_updated_at on public.home_visit_requests';
  execute 'create trigger set_home_visit_requests_updated_at before update on public.home_visit_requests for each row execute function public.set_updated_at()';
end $$;

-- Create audit triggers
do $$
begin
  execute 'drop trigger if exists audit_telemedicine_kiosks on public.telemedicine_kiosks';
  execute 'create trigger audit_telemedicine_kiosks after insert or update or delete on public.telemedicine_kiosks for each row execute function public.audit_row_change()';
  
  execute 'drop trigger if exists audit_home_visit_service_areas on public.home_visit_service_areas';
  execute 'create trigger audit_home_visit_service_areas after insert or update or delete on public.home_visit_service_areas for each row execute function public.audit_row_change()';
  
  execute 'drop trigger if exists audit_home_visit_requests on public.home_visit_requests';
  execute 'create trigger audit_home_visit_requests after insert or update or delete on public.home_visit_requests for each row execute function public.audit_row_change()';
end $$;
