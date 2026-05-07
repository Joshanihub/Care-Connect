-- CareConnect fresh-install Supabase baseline.
-- Run on a new Supabase project. RLS is enabled on every application table.

create schema if not exists extensions;

create extension if not exists "uuid-ossp" with schema extensions;
create extension if not exists "pgcrypto" with schema extensions;
create extension if not exists "postgis" with schema extensions;
create extension if not exists "vector" with schema extensions;

-- Ensure extensions schema is in the search path
alter database postgres set search_path to public, extensions;

-- Create tables first
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  type text not null check (type in ('clinic', 'hospital', 'individual', 'pharmacy', 'lab')),
  subscription_plan text not null default 'free',
  subscription_status text default 'active',
  stripe_customer_id text,
  stripe_subscription_id text,
  settings jsonb not null default '{}',
  metadata jsonb not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete set null,
  role text not null check (role in ('patient','doctor','nurse','admin','superadmin','pharmacist','lab_technician')),
  first_name text not null,
  last_name text not null,
  avatar_url text,
  phone text,
  date_of_birth date,
  gender text,
  blood_type text,
  nationality text,
  id_number text,
  emergency_contact jsonb not null default '{}',
  address jsonb not null default '{}',
  preferences jsonb not null default '{}',
  onboarding_completed boolean not null default false,
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.doctors (
  id uuid primary key references public.profiles(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete set null,
  license_number text not null unique,
  specializations text[] not null default '{}',
  sub_specializations text[] default '{}',
  qualifications jsonb[] default '{}',
  years_of_experience int check (years_of_experience is null or years_of_experience >= 0),
  languages text[] default '{}',
  consultation_fee numeric(12,2),
  telemedicine_fee numeric(12,2),
  bio text,
  availability_schedule jsonb not null default '{}',
  avg_rating numeric(3,2) not null default 0,
  total_reviews int not null default 0,
  total_patients int not null default 0,
  is_available_telemedicine boolean not null default false,
  is_accepting_patients boolean not null default true,
  location geometry(Point, 4326),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.patients (
  id uuid primary key references public.profiles(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete set null,
  medical_record_number text not null unique,
  insurance_provider text,
  insurance_policy_number text,
  allergies text[] default '{}',
  chronic_conditions text[] default '{}',
  current_medications jsonb[] default '{}',
  family_history jsonb not null default '{}',
  lifestyle_info jsonb not null default '{}',
  preferred_doctor_id uuid references public.doctors(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.patients(id) on delete cascade,
  doctor_id uuid references public.doctors(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  appointment_type text not null check (appointment_type in ('in-person','telemedicine','home-visit')),
  status text not null default 'pending' check (status in ('pending','confirmed','checked_in','in_progress','completed','cancelled','no_show','rescheduled')),
  scheduled_at timestamptz not null,
  duration_minutes int not null default 30 check (duration_minutes between 5 and 480),
  reason_for_visit text,
  symptoms text[] default '{}',
  ai_triage_result jsonb not null default '{}',
  priority text not null default 'normal' check (priority in ('low','normal','urgent','emergency')),
  queue_number int,
  waiting_room_token text,
  video_room_url text,
  consultation_notes text,
  follow_up_required boolean not null default false,
  follow_up_date date,
  payment_status text not null default 'pending',
  payment_amount numeric(12,2),
  insurance_claim_id text,
  cancellation_reason text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.medical_records (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.patients(id) on delete cascade,
  doctor_id uuid references public.doctors(id) on delete set null,
  appointment_id uuid references public.appointments(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  record_type text not null check (record_type in ('consultation','lab_result','imaging','prescription','vaccination','surgery','referral')),
  title text not null,
  description text,
  findings text,
  diagnosis text[] default '{}',
  icd_10_codes text[] default '{}',
  attachments jsonb[] default '{}',
  is_confidential boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.patients(id) on delete cascade,
  doctor_id uuid references public.doctors(id) on delete set null,
  appointment_id uuid references public.appointments(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  medications jsonb[] not null,
  diagnosis text,
  notes text,
  status text not null default 'active' check (status in ('active','dispensed','expired','cancelled')),
  dispensed_at timestamptz,
  pharmacy_id uuid references public.organizations(id) on delete set null,
  qr_code text unique,
  valid_until date,
  refills_allowed int not null default 0 check (refills_allowed >= 0),
  refills_used int not null default 0 check (refills_used >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vital_signs (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.patients(id) on delete cascade,
  recorded_by uuid references public.profiles(id) on delete set null,
  appointment_id uuid references public.appointments(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  temperature numeric(5,2),
  blood_pressure_systolic int,
  blood_pressure_diastolic int,
  heart_rate int,
  respiratory_rate int,
  oxygen_saturation numeric(5,2),
  weight numeric(6,2),
  height numeric(6,2),
  bmi numeric(6,2) generated always as (
    case when height is null or height = 0 or weight is null then null
    else weight / ((height / 100) * (height / 100)) end
  ) stored,
  blood_glucose numeric(6,2),
  pain_level int check (pain_level between 0 and 10),
  notes text,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.patients(id) on delete cascade,
  doctor_id uuid references public.doctors(id) on delete cascade,
  appointment_id uuid unique references public.appointments(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  rating int not null check (rating between 1 and 5),
  categories jsonb not null default '{}',
  comment text,
  is_anonymous boolean not null default false,
  is_verified boolean not null default true,
  doctor_response text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete set null,
  type text not null,
  title text not null,
  body text not null,
  data jsonb not null default '{}',
  channel text not null default 'in_app' check (channel in ('in_app','email','sms','push','whatsapp')),
  is_read boolean not null default false,
  sent_at timestamptz,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete set null,
  session_id text,
  messages jsonb[] not null default '{}',
  context jsonb not null default '{}',
  resolved boolean not null default false,
  appointment_booked_id uuid references public.appointments(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid references public.appointments(id) on delete set null,
  patient_id uuid references public.patients(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  stripe_payment_intent_id text unique,
  amount numeric(12,2) not null,
  currency text not null default 'usd',
  status text not null,
  payment_method text,
  insurance_covered numeric(12,2) not null default 0,
  patient_paid numeric(12,2),
  receipt_url text,
  refunded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  price_monthly numeric(12,2),
  price_yearly numeric(12,2),
  stripe_price_id_monthly text,
  stripe_price_id_yearly text,
  features jsonb not null default '[]',
  limits jsonb not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lab_orders (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.patients(id) on delete cascade,
  doctor_id uuid references public.doctors(id) on delete set null,
  appointment_id uuid references public.appointments(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  tests jsonb[] not null default '{}',
  status text not null default 'ordered' check (status in ('ordered','sample_collected','processing','completed','cancelled')),
  priority text not null default 'normal' check (priority in ('low','normal','urgent','emergency','routine','stat','critical')),
  results jsonb not null default '{}',
  result_file_url text,
  lab_id uuid references public.organizations(id) on delete set null,
  notes text,
  ordered_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id uuid,
  old_data jsonb,
  new_data jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now()
);

-- Create indexes
create index if not exists profiles_org_role_idx on public.profiles (organization_id, role);
create index if not exists doctors_org_idx on public.doctors (organization_id);
create index if not exists doctors_location_gist_idx on public.doctors using gist (location);
create index if not exists patients_org_idx on public.patients (organization_id);
create index if not exists appointments_org_scheduled_idx on public.appointments (organization_id, scheduled_at);
create index if not exists appointments_patient_scheduled_idx on public.appointments (patient_id, scheduled_at);
create index if not exists appointments_doctor_scheduled_idx on public.appointments (doctor_id, scheduled_at);
create index if not exists medical_records_org_patient_idx on public.medical_records (organization_id, patient_id, created_at desc);
create index if not exists prescriptions_org_patient_idx on public.prescriptions (organization_id, patient_id, created_at desc);
create index if not exists vital_signs_patient_recorded_idx on public.vital_signs (patient_id, recorded_at desc);
create index if not exists notifications_user_read_idx on public.notifications (user_id, is_read, created_at desc);
create index if not exists payments_org_created_idx on public.payments (organization_id, created_at desc);
create index if not exists lab_orders_org_status_idx on public.lab_orders (organization_id, status, ordered_at desc);
create index if not exists audit_logs_user_created_idx on public.audit_logs (user_id, created_at desc);
create index if not exists audit_logs_resource_idx on public.audit_logs (resource_type, resource_id);

-- Create functions after tables exist
create or replace function public.current_role()
returns text
language sql
stable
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
as $$
  select coalesce(
    nullif(auth.jwt() ->> 'organization_id', '')::uuid,
    (select organization_id from public.profiles where id = auth.uid())
  )
$$;

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
as $$
  select public.current_role() = 'superadmin'
$$;

create or replace function public.is_org_admin(target_org uuid)
returns boolean
language sql
stable
as $$
  select public.is_platform_admin()
    or (
      target_org is not null
      and target_org = public.current_organization_id()
      and public.current_role() in ('admin', 'superadmin')
    )
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  changed_id uuid;
begin
  changed_id := coalesce(new.id, old.id);

  insert into public.audit_logs (user_id, action, resource_type, resource_id, old_data, new_data)
  values (
    auth.uid(),
    tg_op,
    tg_table_name,
    changed_id,
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) else null end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) else null end
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

-- Create triggers
do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'organizations','profiles','doctors','patients','appointments','medical_records','prescriptions',
    'vital_signs','reviews','notifications','ai_conversations','payments','subscription_plans','lab_orders'
  ]
  loop
    execute format('drop trigger if exists set_%I_updated_at on public.%I', table_name, table_name);
    execute format('create trigger set_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()', table_name, table_name);
  end loop;

  foreach table_name in array array[
    'profiles','doctors','patients','appointments','medical_records','prescriptions','vital_signs',
    'reviews','notifications','ai_conversations','payments','lab_orders'
  ]
  loop
    execute format('drop trigger if exists audit_%I on public.%I', table_name, table_name);
    execute format('create trigger audit_%I after insert or update or delete on public.%I for each row execute function public.audit_row_change()', table_name, table_name);
  end loop;
end $$;

-- Enable RLS
alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.doctors enable row level security;
alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.medical_records enable row level security;
alter table public.prescriptions enable row level security;
alter table public.vital_signs enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.payments enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.lab_orders enable row level security;
alter table public.audit_logs enable row level security;

-- Create RLS policies
-- First, drop existing policies for idempotent execution
do $$
declare
  r record;
begin
  for r in (
    select policyname, tablename 
    from pg_policies 
    where schemaname = 'public' 
    and tablename in (
      'organizations','profiles','doctors','patients','appointments','medical_records',
      'prescriptions','vital_signs','reviews','notifications','ai_conversations',
      'payments','subscription_plans','lab_orders','audit_logs'
    )
  ) loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

create policy organizations_select on public.organizations for select using (is_active or public.is_platform_admin());
create policy organizations_insert on public.organizations for insert with check (auth.uid() is not null);
create policy organizations_update on public.organizations for update using (public.is_org_admin(id)) with check (public.is_org_admin(id));
create policy organizations_delete on public.organizations for delete using (public.is_platform_admin());

create policy profiles_select on public.profiles for select using (
  id = auth.uid() or public.is_platform_admin() or organization_id = public.current_organization_id() or role = 'doctor'
);
create policy profiles_insert on public.profiles for insert with check (id = auth.uid() or public.is_platform_admin());
create policy profiles_update on public.profiles for update using (id = auth.uid() or public.is_org_admin(organization_id)) with check (id = auth.uid() or public.is_org_admin(organization_id));
create policy profiles_delete on public.profiles for delete using (public.is_platform_admin());

create policy doctors_select on public.doctors for select using (
  is_accepting_patients or id = auth.uid() or organization_id = public.current_organization_id() or public.is_platform_admin()
);
create policy doctors_insert on public.doctors for insert with check (id = auth.uid() or public.is_org_admin(organization_id));
create policy doctors_update on public.doctors for update using (id = auth.uid() or public.is_org_admin(organization_id)) with check (id = auth.uid() or public.is_org_admin(organization_id));
create policy doctors_delete on public.doctors for delete using (public.is_org_admin(organization_id));

create policy patients_select on public.patients for select using (
  id = auth.uid()
  or organization_id = public.current_organization_id()
  or exists (select 1 from public.appointments a where a.patient_id = patients.id and a.doctor_id = auth.uid())
  or public.is_platform_admin()
);
create policy patients_insert on public.patients for insert with check (id = auth.uid() or public.is_org_admin(organization_id));
create policy patients_update on public.patients for update using (id = auth.uid() or public.is_org_admin(organization_id)) with check (id = auth.uid() or public.is_org_admin(organization_id));
create policy patients_delete on public.patients for delete using (public.is_org_admin(organization_id));

create policy appointments_select on public.appointments for select using (
  patient_id = auth.uid() or doctor_id = auth.uid() or organization_id = public.current_organization_id() or public.is_platform_admin()
);
create policy appointments_insert on public.appointments for insert with check (
  patient_id = auth.uid() or doctor_id = auth.uid() or public.is_org_admin(organization_id)
);
create policy appointments_update on public.appointments for update using (
  patient_id = auth.uid() or doctor_id = auth.uid() or public.is_org_admin(organization_id)
) with check (
  patient_id = auth.uid() or doctor_id = auth.uid() or public.is_org_admin(organization_id)
);
create policy appointments_delete on public.appointments for delete using (public.is_org_admin(organization_id));

create policy medical_records_select on public.medical_records for select using (
  patient_id = auth.uid() or doctor_id = auth.uid() or organization_id = public.current_organization_id() or public.is_platform_admin()
);
create policy medical_records_insert on public.medical_records for insert with check (doctor_id = auth.uid() or public.is_org_admin(organization_id));
create policy medical_records_update on public.medical_records for update using (doctor_id = auth.uid() or public.is_org_admin(organization_id)) with check (doctor_id = auth.uid() or public.is_org_admin(organization_id));
create policy medical_records_delete on public.medical_records for delete using (public.is_org_admin(organization_id));

create policy prescriptions_select on public.prescriptions for select using (
  patient_id = auth.uid() or doctor_id = auth.uid() or organization_id = public.current_organization_id() or public.current_role() = 'pharmacist' or public.is_platform_admin()
);
create policy prescriptions_insert on public.prescriptions for insert with check (doctor_id = auth.uid() or public.is_org_admin(organization_id));
create policy prescriptions_update on public.prescriptions for update using (doctor_id = auth.uid() or public.is_org_admin(organization_id) or public.current_role() = 'pharmacist') with check (doctor_id = auth.uid() or public.is_org_admin(organization_id) or public.current_role() = 'pharmacist');
create policy prescriptions_delete on public.prescriptions for delete using (public.is_org_admin(organization_id));

create policy vital_signs_select on public.vital_signs for select using (
  patient_id = auth.uid() or recorded_by = auth.uid() or organization_id = public.current_organization_id() or public.is_platform_admin()
);
create policy vital_signs_insert on public.vital_signs for insert with check (patient_id = auth.uid() or recorded_by = auth.uid() or public.is_org_admin(organization_id));
create policy vital_signs_update on public.vital_signs for update using (recorded_by = auth.uid() or public.is_org_admin(organization_id)) with check (recorded_by = auth.uid() or public.is_org_admin(organization_id));
create policy vital_signs_delete on public.vital_signs for delete using (public.is_org_admin(organization_id));

create policy reviews_select on public.reviews for select using (is_anonymous or patient_id = auth.uid() or doctor_id = auth.uid() or organization_id = public.current_organization_id() or public.is_platform_admin());
create policy reviews_insert on public.reviews for insert with check (patient_id = auth.uid());
create policy reviews_update on public.reviews for update using (patient_id = auth.uid() or doctor_id = auth.uid() or public.is_org_admin(organization_id));
create policy reviews_delete on public.reviews for delete using (patient_id = auth.uid() or public.is_org_admin(organization_id));

create policy notifications_select on public.notifications for select using (user_id = auth.uid() or public.is_org_admin(organization_id));
create policy notifications_insert on public.notifications for insert with check (auth.uid() is not null);
create policy notifications_update on public.notifications for update using (user_id = auth.uid() or public.is_org_admin(organization_id));
create policy notifications_delete on public.notifications for delete using (user_id = auth.uid() or public.is_org_admin(organization_id));

create policy ai_conversations_select on public.ai_conversations for select using (user_id = auth.uid() or public.is_org_admin(organization_id));
create policy ai_conversations_insert on public.ai_conversations for insert with check (user_id = auth.uid() or public.is_org_admin(organization_id));
create policy ai_conversations_update on public.ai_conversations for update using (user_id = auth.uid() or public.is_org_admin(organization_id));
create policy ai_conversations_delete on public.ai_conversations for delete using (user_id = auth.uid() or public.is_org_admin(organization_id));

create policy payments_select on public.payments for select using (patient_id = auth.uid() or organization_id = public.current_organization_id() or public.is_platform_admin());
create policy payments_insert on public.payments for insert with check (patient_id = auth.uid() or public.is_org_admin(organization_id));
create policy payments_update on public.payments for update using (public.is_org_admin(organization_id) or public.is_platform_admin());
create policy payments_delete on public.payments for delete using (public.is_platform_admin());

create policy subscription_plans_select on public.subscription_plans for select using (is_active or public.is_platform_admin());
create policy subscription_plans_write on public.subscription_plans for all using (public.is_platform_admin()) with check (public.is_platform_admin());

create policy lab_orders_select on public.lab_orders for select using (
  patient_id = auth.uid() or doctor_id = auth.uid() or organization_id = public.current_organization_id() or public.current_role() = 'lab_technician' or public.is_platform_admin()
);
create policy lab_orders_insert on public.lab_orders for insert with check (doctor_id = auth.uid() or public.is_org_admin(organization_id));
create policy lab_orders_update on public.lab_orders for update using (doctor_id = auth.uid() or public.is_org_admin(organization_id) or public.current_role() = 'lab_technician') with check (doctor_id = auth.uid() or public.is_org_admin(organization_id) or public.current_role() = 'lab_technician');
create policy lab_orders_delete on public.lab_orders for delete using (public.is_org_admin(organization_id));

create policy audit_logs_select on public.audit_logs for select using (user_id = auth.uid() or public.current_role() in ('admin','superadmin'));
create policy audit_logs_insert on public.audit_logs for insert with check (auth.uid() is not null or public.is_platform_admin());

-- Insert subscription plans
insert into public.subscription_plans (name, description, price_monthly, price_yearly, features, limits)
values
  ('Free', 'Basic scheduling for solo practices getting started.', 0, 0,
   '["Basic scheduling","Patient records","Email notifications"]',
   '{"max_doctors":1,"max_patients":50,"max_appointments_per_month":100}'),
  ('Starter', 'Telemedicine and AI-assisted intake for growing clinics.', 29, 278,
   '["Everything in Free","Telemedicine","AI Symptom Checker","SMS notifications","Analytics"]',
   '{"max_doctors":5,"max_patients":500,"max_appointments_per_month":1000}'),
  ('Professional', 'Advanced AI, integrations, and custom branding.', 99, 950,
   '["Everything in Starter","AI Clinical Decision Support","Lab & Pharmacy integration","Custom branding","Priority support","API access"]',
   '{"max_doctors":20,"max_patients":5000,"max_appointments_per_month":"unlimited"}'),
  ('Enterprise', 'Dedicated infrastructure and enterprise support.', null, null,
   '["Everything in Professional","Dedicated infrastructure","Custom integrations","SLA guarantee","Onboarding team","HIPAA BAA"]',
   '{"max_doctors":"unlimited","max_patients":"unlimited","max_appointments_per_month":"unlimited"}')
on conflict (name) do update set
  description = excluded.description,
  price_monthly = excluded.price_monthly,
  price_yearly = excluded.price_yearly,
  features = excluded.features,
  limits = excluded.limits,
  updated_at = now();
