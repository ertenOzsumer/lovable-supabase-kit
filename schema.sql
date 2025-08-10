-- Supabase schema for `law_sphere_signups`
-- Run this in SQL editor or `psql` connected to your project DB.

create extension if not exists "uuid-ossp";

create table if not exists public.law_sphere_signups (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null unique,
  law_firm text not null,
  message text
);

-- Enable Row Level Security (keep table private).
alter table public.law_sphere_signups enable row level security;

-- No public policies: we will insert through an Edge Function using the service role key.
-- If you *must* allow anonymous inserts (not recommended), uncomment and restrict as needed:
-- create policy "anon can insert signups"
--   on public.law_sphere_signups
--   for insert
--   to anon
--   with check (true);
