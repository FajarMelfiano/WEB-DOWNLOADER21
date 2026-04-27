create extension if not exists "pgcrypto";
create schema if not exists private;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_profile_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, profile_id)
);

create table if not exists public.download_jobs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  source_url text not null,
  source_kind text not null check (source_kind in ('direct_file', 'web_page')),
  status text not null check (status in ('queued', 'analyzing', 'downloading', 'completed', 'failed', 'cancelled')),
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  title text,
  summary text,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.discovered_assets (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.download_jobs (id) on delete cascade,
  asset_url text not null,
  asset_type text not null check (asset_type in ('document', 'image')),
  mime_type text,
  title text,
  status text not null default 'discovered',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.stored_files (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.download_jobs (id) on delete cascade,
  asset_id uuid references public.discovered_assets (id) on delete set null,
  bucket_name text not null,
  storage_path text not null,
  file_name text not null,
  mime_type text,
  size_bytes bigint,
  created_at timestamptz not null default now()
);

create table if not exists public.exports (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.download_jobs (id) on delete cascade,
  format text not null check (format in ('json', 'csv', 'markdown')),
  status text not null check (status in ('pending', 'completed', 'failed')),
  storage_path text,
  created_at timestamptz not null default now()
);

create table if not exists private.downloader_cache_entries (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  cache_key text not null,
  payload jsonb not null default '{}'::jsonb,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (workspace_id, cache_key)
);

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.download_jobs enable row level security;
alter table public.discovered_assets enable row level security;
alter table public.stored_files enable row level security;
alter table public.exports enable row level security;
alter table private.downloader_cache_entries enable row level security;

create or replace function public.is_workspace_member(target_workspace uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = target_workspace
      and wm.profile_id = auth.uid()
  );
$$;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles' and policyname = 'profiles_select_own') then
    create policy "profiles_select_own"
    on public.profiles for select
    using (id = (select auth.uid()));
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles' and policyname = 'profiles_insert_own') then
    create policy "profiles_insert_own"
    on public.profiles for insert
    with check (id = (select auth.uid()));
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles' and policyname = 'profiles_update_own') then
    create policy "profiles_update_own"
    on public.profiles for update
    using (id = (select auth.uid()))
    with check (id = (select auth.uid()));
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'workspaces' and policyname = 'workspaces_member_access') then
    create policy "workspaces_member_access"
    on public.workspaces for select
    using (public.is_workspace_member(id));
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'workspaces' and policyname = 'workspaces_insert_own') then
    create policy "workspaces_insert_own"
    on public.workspaces for insert
    with check (owner_profile_id = (select auth.uid()));
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'workspace_members' and policyname = 'workspace_members_member_access') then
    create policy "workspace_members_member_access"
    on public.workspace_members for select
    using (public.is_workspace_member(workspace_id));
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'workspace_members' and policyname = 'workspace_members_insert_owner') then
    create policy "workspace_members_insert_owner"
    on public.workspace_members for insert
    with check (
      profile_id = (select auth.uid())
      and role = 'owner'
      and exists (
        select 1 from public.workspaces w
        where w.id = workspace_id
          and w.owner_profile_id = (select auth.uid())
      )
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'download_jobs' and policyname = 'download_jobs_member_access') then
    create policy "download_jobs_member_access"
    on public.download_jobs for select
    using (public.is_workspace_member(workspace_id));
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'download_jobs' and policyname = 'download_jobs_insert_member') then
    create policy "download_jobs_insert_member"
    on public.download_jobs for insert
    with check (
      profile_id = (select auth.uid())
      and public.is_workspace_member(workspace_id)
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'download_jobs' and policyname = 'download_jobs_update_owner') then
    create policy "download_jobs_update_owner"
    on public.download_jobs for update
    using (
      profile_id = (select auth.uid())
      and public.is_workspace_member(workspace_id)
    )
    with check (
      profile_id = (select auth.uid())
      and public.is_workspace_member(workspace_id)
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'discovered_assets' and policyname = 'discovered_assets_member_access') then
    create policy "discovered_assets_member_access"
    on public.discovered_assets for select
    using (
      exists (
        select 1 from public.download_jobs dj
        where dj.id = job_id
          and public.is_workspace_member(dj.workspace_id)
      )
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'discovered_assets' and policyname = 'discovered_assets_insert_member') then
    create policy "discovered_assets_insert_member"
    on public.discovered_assets for insert
    with check (
      exists (
        select 1 from public.download_jobs dj
        where dj.id = job_id
          and dj.profile_id = (select auth.uid())
          and public.is_workspace_member(dj.workspace_id)
      )
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'discovered_assets' and policyname = 'discovered_assets_update_member') then
    create policy "discovered_assets_update_member"
    on public.discovered_assets for update
    using (
      exists (
        select 1 from public.download_jobs dj
        where dj.id = job_id
          and dj.profile_id = (select auth.uid())
          and public.is_workspace_member(dj.workspace_id)
      )
    )
    with check (
      exists (
        select 1 from public.download_jobs dj
        where dj.id = job_id
          and dj.profile_id = (select auth.uid())
          and public.is_workspace_member(dj.workspace_id)
      )
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'stored_files' and policyname = 'stored_files_member_access') then
    create policy "stored_files_member_access"
    on public.stored_files for select
    using (
      exists (
        select 1 from public.download_jobs dj
        where dj.id = job_id
          and public.is_workspace_member(dj.workspace_id)
      )
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'stored_files' and policyname = 'stored_files_insert_member') then
    create policy "stored_files_insert_member"
    on public.stored_files for insert
    with check (
      exists (
        select 1 from public.download_jobs dj
        where dj.id = job_id
          and dj.profile_id = (select auth.uid())
          and public.is_workspace_member(dj.workspace_id)
      )
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'exports' and policyname = 'exports_member_access') then
    create policy "exports_member_access"
    on public.exports for select
    using (
      exists (
        select 1 from public.download_jobs dj
        where dj.id = job_id
          and public.is_workspace_member(dj.workspace_id)
      )
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'exports' and policyname = 'exports_insert_member') then
    create policy "exports_insert_member"
    on public.exports for insert
    with check (
      exists (
        select 1 from public.download_jobs dj
        where dj.id = job_id
          and dj.profile_id = (select auth.uid())
          and public.is_workspace_member(dj.workspace_id)
      )
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'exports' and policyname = 'exports_update_member') then
    create policy "exports_update_member"
    on public.exports for update
    using (
      exists (
        select 1 from public.download_jobs dj
        where dj.id = job_id
          and dj.profile_id = (select auth.uid())
          and public.is_workspace_member(dj.workspace_id)
      )
    )
    with check (
      exists (
        select 1 from public.download_jobs dj
        where dj.id = job_id
          and dj.profile_id = (select auth.uid())
          and public.is_workspace_member(dj.workspace_id)
      )
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'private' and tablename = 'downloader_cache_entries' and policyname = 'downloader_cache_entries_member_access') then
    create policy "downloader_cache_entries_member_access"
    on private.downloader_cache_entries for select
    using (public.is_workspace_member(workspace_id));
  end if;
end
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create index if not exists download_jobs_workspace_id_idx on public.download_jobs (workspace_id);
create index if not exists download_jobs_profile_id_idx on public.download_jobs (profile_id);
create index if not exists discovered_assets_job_id_idx on public.discovered_assets (job_id);
create index if not exists stored_files_job_id_idx on public.stored_files (job_id);
create index if not exists stored_files_asset_id_idx on public.stored_files (asset_id);
create index if not exists exports_job_id_idx on public.exports (job_id);
create index if not exists workspace_members_profile_id_idx on public.workspace_members (profile_id);
create index if not exists workspaces_owner_profile_id_idx on public.workspaces (owner_profile_id);
create index if not exists downloader_cache_entries_workspace_id_idx on private.downloader_cache_entries (workspace_id);

drop trigger if exists download_jobs_touch_updated_at on public.download_jobs;
create trigger download_jobs_touch_updated_at
before update on public.download_jobs
for each row
execute function public.touch_updated_at();

insert into storage.buckets (id, name, public)
values ('downloads', 'downloads', false), ('exports', 'exports', false)
on conflict (id) do nothing;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'downloads_member_select') then
    create policy "downloads_member_select"
    on storage.objects for select
    using (
      bucket_id = 'downloads'
      and public.is_workspace_member((storage.foldername(name))[1]::uuid)
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'downloads_member_insert') then
    create policy "downloads_member_insert"
    on storage.objects for insert
    with check (
      bucket_id = 'downloads'
      and public.is_workspace_member((storage.foldername(name))[1]::uuid)
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'exports_member_select') then
    create policy "exports_member_select"
    on storage.objects for select
    using (
      bucket_id = 'exports'
      and public.is_workspace_member((storage.foldername(name))[1]::uuid)
    );
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'exports_member_insert') then
    create policy "exports_member_insert"
    on storage.objects for insert
    with check (
      bucket_id = 'exports'
      and public.is_workspace_member((storage.foldername(name))[1]::uuid)
    );
  end if;
end
$$;
