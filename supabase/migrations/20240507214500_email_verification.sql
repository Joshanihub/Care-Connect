-- Migration to add email verification tracking
create table if not exists public.email_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  email text not null,
  token text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  verified_at timestamptz
);

-- Add index for token lookup
create index if not exists email_verifications_token_idx on public.email_verifications(token);
create index if not exists email_verifications_user_id_idx on public.email_verifications(user_id);

-- Enable RLS
alter table public.email_verifications enable row level security;

-- Policies
drop policy if exists "Users can view their own verifications" on public.email_verifications;
create policy "Users can view their own verifications"
  on public.email_verifications for select
  using (auth.uid() = user_id);

-- We don't want users to be able to insert/update this directly via client
-- It will be handled by service role in the API
