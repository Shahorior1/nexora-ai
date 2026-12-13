-- NEXORA AI · Supabase schema (Phase 2 reference)
-- Run in the Supabase SQL editor once a project is provisioned.
-- Local-first storage is active now; this schema is prepared for syncing later.
-- Free tier only: no billing tables, no paid plans, no card data.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  plan text not null default 'free' check (plan in ('free')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  description text,
  prompt text,
  template_id text,
  provider text not null default 'gemini',
  model text not null default 'gemini-2.5-flash',
  kind text not null default 'generated' check (kind in ('generated', 'sample')),
  version integer not null default 1,
  status text not null default 'draft' check (status in ('draft', 'building', 'ready', 'live', 'error')),
  preview_url text,
  domain text,
  thumbnail_variant text default 'norr',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  path text not null,
  language text not null default 'html',
  content text not null default '',
  updated_at timestamptz not null default now(),
  unique (project_id, path)
);

create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  prompt text not null,
  provider text not null,
  model text not null,
  summary text,
  status text not null default 'queued' check (status in ('queued', 'running', 'complete', 'failed', 'stopped')),
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  finish_reason text,
  error text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.deployments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  provider text not null default 'static',
  deployment_id text,
  url text,
  status text not null default 'building' check (status in ('building', 'ready', 'error')),
  created_at timestamptz not null default now()
);

create index if not exists projects_owner_idx on public.projects (owner_id, updated_at desc);
create index if not exists generations_project_idx on public.generations (project_id, created_at desc);
create index if not exists project_files_project_idx on public.project_files (project_id);

-- Keep updated_at fresh -----------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
for each row execute function public.touch_updated_at();

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
for each row execute function public.touch_updated_at();

-- Create a profile when a user signs up --------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Row level security ---------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_files enable row level security;
alter table public.generations enable row level security;
alter table public.deployments enable row level security;

drop policy if exists "read own profile" on public.profiles;
drop policy if exists "update own profile" on public.profiles;
drop policy if exists "own projects" on public.projects;
drop policy if exists "own project files" on public.project_files;
drop policy if exists "own generations" on public.generations;
drop policy if exists "own deployments" on public.deployments;

create policy "read own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "own projects" on public.projects
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "own project files" on public.project_files
  for all using (
    exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  )
  with check (
    exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  );

create policy "own generations" on public.generations
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "own deployments" on public.deployments
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
