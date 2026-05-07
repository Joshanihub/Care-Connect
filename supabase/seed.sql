-- Optional demo seed data for local development only.
-- Auth-linked profile rows are intentionally not inserted here because they must
-- reference real auth.users records created through Supabase Auth.

insert into public.organizations (name, slug, type, subscription_plan, subscription_status, settings)
values
  ('CareConnect Demo Clinic', 'demo-clinic', 'clinic', 'professional', 'active', '{"brand_color":"#0EA5E9"}')
on conflict (slug) do update set
  name = excluded.name,
  type = excluded.type,
  subscription_plan = excluded.subscription_plan,
  subscription_status = excluded.subscription_status,
  settings = excluded.settings,
  updated_at = now();
