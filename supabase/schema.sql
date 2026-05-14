-- IoT Solution Studio cloud persistence schema.
-- Run this in the Supabase SQL editor before deploying to Vercel.
-- The app uses SUPABASE_SERVICE_ROLE_KEY only from server-side API routes.

create table if not exists public.app_users (
  id text primary key,
  email text not null unique,
  name text not null,
  created_at timestamptz not null,
  plan text not null default 'free' check (plan in ('free', 'builder', 'consultant')),
  password_hash text not null,
  password_salt text not null
);

create table if not exists public.saved_projects (
  id text not null,
  owner_id text not null references public.app_users(id) on delete cascade,
  title text not null,
  saved_at timestamptz not null,
  form jsonb not null,
  context_inputs jsonb not null,
  solution jsonb not null,
  primary key (owner_id, id)
);

create index if not exists saved_projects_owner_saved_at_idx
  on public.saved_projects (owner_id, saved_at desc);

create unique index if not exists saved_projects_owner_title_idx
  on public.saved_projects (owner_id, title);

alter table public.app_users enable row level security;
alter table public.saved_projects enable row level security;

-- No client-side RLS policies are added on purpose.
-- Server routes use the Supabase service role key, which bypasses RLS.
-- Supabase's Data API may require explicit grants for newly-created tables.
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.app_users to service_role;
grant select, insert, update, delete on table public.saved_projects to service_role;
