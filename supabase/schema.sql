create extension if not exists "pgcrypto";

do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role') then
    create type public.app_role as enum ('ta', 'head_ta', 'instructor');
  end if;

  if not exists (select 1 from pg_type where typname = 'request_status') then
    create type public.request_status as enum ('open', 'claimed', 'cancelled');
  end if;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role public.app_role not null default 'ta',
  course_code text not null default 'BMED 1000',
  phone text,
  notification_preference text not null default 'email',
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.sub_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles (id) on delete cascade,
  claimed_by uuid references public.profiles (id) on delete set null,
  course_code text not null default 'BMED 1000',
  section_name text not null,
  shift_date date not null,
  start_time time not null,
  end_time time not null,
  location text,
  reason text,
  coverage_notes text,
  status public.request_status not null default 'open',
  created_at timestamptz not null default timezone('utc', now()),
  claimed_at timestamptz,
  constraint valid_time_range check (end_time > start_time)
);

create table if not exists public.notification_log (
  id uuid primary key default gen_random_uuid(),
  sub_request_id uuid not null references public.sub_requests (id) on delete cascade,
  recipient_email text not null,
  channel text not null default 'email',
  template_key text not null,
  status text not null default 'queued',
  sent_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_sub_requests_status_date on public.sub_requests (status, shift_date);
create index if not exists idx_sub_requests_requester on public.sub_requests (requester_id);
create index if not exists idx_sub_requests_claimed_by on public.sub_requests (claimed_by);

alter table public.profiles enable row level security;
alter table public.sub_requests enable row level security;
alter table public.notification_log enable row level security;

drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles
  for select
  to authenticated
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "sub_requests_select_authenticated" on public.sub_requests;
create policy "sub_requests_select_authenticated"
  on public.sub_requests
  for select
  to authenticated
  using (true);

drop policy if exists "sub_requests_insert_own" on public.sub_requests;
create policy "sub_requests_insert_own"
  on public.sub_requests
  for insert
  to authenticated
  with check (requester_id = auth.uid());

drop policy if exists "sub_requests_update_open_or_staff" on public.sub_requests;
create policy "sub_requests_update_open_or_staff"
  on public.sub_requests
  for update
  to authenticated
  using (
    requester_id = auth.uid()
    or claimed_by = auth.uid()
    or status = 'open'
    or exists (
      select 1
      from public.profiles profiles
      where profiles.id = auth.uid()
        and profiles.role in ('head_ta', 'instructor')
    )
  )
  with check (
    requester_id = auth.uid()
    or claimed_by = auth.uid()
    or status in ('open', 'claimed', 'cancelled')
    or exists (
      select 1
      from public.profiles profiles
      where profiles.id = auth.uid()
        and profiles.role in ('head_ta', 'instructor')
    )
  );

drop policy if exists "notification_log_select_authenticated" on public.notification_log;
create policy "notification_log_select_authenticated"
  on public.notification_log
  for select
  to authenticated
  using (true);
