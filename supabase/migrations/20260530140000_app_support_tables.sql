-- Support tables required by the application shell.

create table if not exists public.user_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  dark_mode boolean not null default false,
  compact_view boolean not null default false,
  language text not null default 'en',
  timezone text not null default 'America/New_York',
  date_format text not null default 'MM/DD/YYYY',
  currency text not null default 'USD',
  email_notifications boolean not null default true,
  push_notifications boolean not null default true,
  sms_notifications boolean not null default false,
  appointment_reminders boolean not null default true,
  prescription_refills boolean not null default true,
  system_updates boolean not null default false,
  two_factor_enabled boolean not null default false,
  session_timeout integer not null default 30 check (session_timeout between 5 and 120),
  auto_logout boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table if not exists public.help_faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text not null default 'general',
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.symptoms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'general',
  is_active boolean not null default true,
  severity_hint text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.kiosk_bookings (
  id uuid primary key default gen_random_uuid(),
  kiosk_id uuid not null references public.telemedicine_kiosks(id) on delete cascade,
  patient_id uuid not null references public.profiles(id) on delete cascade,
  appointment_id uuid references public.appointments(id) on delete set null,
  booking_time timestamptz not null,
  status text not null default 'confirmed' check (status in ('pending','confirmed','cancelled','completed','no_show')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists user_settings_user_id_idx on public.user_settings(user_id);
create index if not exists help_faqs_published_idx on public.help_faqs(is_published, sort_order);
create index if not exists symptoms_active_idx on public.symptoms(is_active, category);
create index if not exists kiosk_bookings_patient_idx on public.kiosk_bookings(patient_id, booking_time desc);
create index if not exists kiosk_bookings_kiosk_idx on public.kiosk_bookings(kiosk_id, booking_time desc);

alter table public.user_settings enable row level security;
alter table public.help_faqs enable row level security;
alter table public.symptoms enable row level security;
alter table public.kiosk_bookings enable row level security;

drop policy if exists user_settings_select on public.user_settings;
drop policy if exists user_settings_insert on public.user_settings;
drop policy if exists user_settings_update on public.user_settings;
drop policy if exists user_settings_delete on public.user_settings;
create policy user_settings_select on public.user_settings for select using (user_id = auth.uid() or public.is_platform_admin());
create policy user_settings_insert on public.user_settings for insert with check (user_id = auth.uid() or public.is_platform_admin());
create policy user_settings_update on public.user_settings for update using (user_id = auth.uid() or public.is_platform_admin()) with check (user_id = auth.uid() or public.is_platform_admin());
create policy user_settings_delete on public.user_settings for delete using (user_id = auth.uid() or public.is_platform_admin());

drop policy if exists help_faqs_select on public.help_faqs;
drop policy if exists help_faqs_write on public.help_faqs;
create policy help_faqs_select on public.help_faqs for select using (is_published or public.current_role() in ('admin','superadmin'));
create policy help_faqs_write on public.help_faqs for all using (public.current_role() in ('admin','superadmin')) with check (public.current_role() in ('admin','superadmin'));

drop policy if exists symptoms_select on public.symptoms;
drop policy if exists symptoms_write on public.symptoms;
create policy symptoms_select on public.symptoms for select using (is_active or public.current_role() in ('admin','superadmin'));
create policy symptoms_write on public.symptoms for all using (public.current_role() in ('admin','superadmin')) with check (public.current_role() in ('admin','superadmin'));

drop policy if exists kiosk_bookings_select on public.kiosk_bookings;
drop policy if exists kiosk_bookings_insert on public.kiosk_bookings;
drop policy if exists kiosk_bookings_update on public.kiosk_bookings;
drop policy if exists kiosk_bookings_delete on public.kiosk_bookings;
create policy kiosk_bookings_select on public.kiosk_bookings for select using (patient_id = auth.uid() or public.current_role() in ('admin','superadmin'));
create policy kiosk_bookings_insert on public.kiosk_bookings for insert with check (patient_id = auth.uid() or public.current_role() in ('admin','superadmin'));
create policy kiosk_bookings_update on public.kiosk_bookings for update using (patient_id = auth.uid() or public.current_role() in ('admin','superadmin')) with check (patient_id = auth.uid() or public.current_role() in ('admin','superadmin'));
create policy kiosk_bookings_delete on public.kiosk_bookings for delete using (public.current_role() in ('admin','superadmin'));

drop trigger if exists set_user_settings_updated_at on public.user_settings;
create trigger set_user_settings_updated_at before update on public.user_settings for each row execute function public.set_updated_at();
drop trigger if exists set_help_faqs_updated_at on public.help_faqs;
create trigger set_help_faqs_updated_at before update on public.help_faqs for each row execute function public.set_updated_at();
drop trigger if exists set_symptoms_updated_at on public.symptoms;
create trigger set_symptoms_updated_at before update on public.symptoms for each row execute function public.set_updated_at();
drop trigger if exists set_kiosk_bookings_updated_at on public.kiosk_bookings;
create trigger set_kiosk_bookings_updated_at before update on public.kiosk_bookings for each row execute function public.set_updated_at();
