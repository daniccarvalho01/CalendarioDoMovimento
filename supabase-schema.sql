-- Calendario do Movimento - Supabase schema
-- Rode este script no SQL Editor do Supabase antes de usar o app.

create extension if not exists pgcrypto;

create table if not exists public.clinics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('parent', 'doctor', 'both')),
  full_name text not null,
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('parent', 'doctor', 'both'));

create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  parent_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  weight numeric(6,2) not null default 0,
  height numeric(6,2) not null default 0,
  guardian_name text,
  guardian_phone text,
  goal text,
  prize text,
  color text,
  pediatric_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activity_days (
  child_id uuid not null references public.children(id) on delete cascade,
  day date not null,
  status text not null check (status in ('done', 'missed', 'locked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (child_id, day)
);

alter table public.clinics enable row level security;
alter table public.profiles enable row level security;
alter table public.children enable row level security;
alter table public.activity_days enable row level security;

create or replace function public.current_profile_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.current_profile_clinic()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select clinic_id from public.profiles where id = auth.uid()
$$;

drop policy if exists "users can create clinics" on public.clinics;
create policy "users can create clinics"
on public.clinics for insert
to authenticated
with check (owner_id = auth.uid());

drop policy if exists "clinic members can read clinics" on public.clinics;
create policy "clinic members can read clinics"
on public.clinics for select
to authenticated
using (
  owner_id = auth.uid()
  or id = public.current_profile_clinic()
);

drop policy if exists "users can create own profile" on public.profiles;
create policy "users can create own profile"
on public.profiles for insert
to authenticated
with check (id = auth.uid());

drop policy if exists "users can read own profile" on public.profiles;
create policy "users can read own profile"
on public.profiles for select
to authenticated
using (id = auth.uid());

drop policy if exists "users can update own profile" on public.profiles;
create policy "users can update own profile"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "parents create children in own clinic" on public.children;
create policy "parents create children in own clinic"
on public.children for insert
to authenticated
with check (
  parent_id = auth.uid()
  and clinic_id = public.current_profile_clinic()
  and public.current_profile_role() in ('parent', 'both')
);

drop policy if exists "parents read own children doctors read clinic children" on public.children;
create policy "parents read own children doctors read clinic children"
on public.children for select
to authenticated
using (
  parent_id = auth.uid()
  or (
      public.current_profile_role() in ('doctor', 'both')
    and clinic_id = public.current_profile_clinic()
  )
);

drop policy if exists "parents update own children" on public.children;
create policy "parents update own children"
on public.children for update
to authenticated
using (
  parent_id = auth.uid()
  or (
    public.current_profile_role() in ('doctor', 'both')
    and clinic_id = public.current_profile_clinic()
  )
)
with check (
  parent_id = auth.uid()
  or (
    public.current_profile_role() in ('doctor', 'both')
    and clinic_id = public.current_profile_clinic()
  )
);

drop policy if exists "parents manage own child activity doctors read clinic activity" on public.activity_days;
create policy "parents manage own child activity doctors read clinic activity"
on public.activity_days for select
to authenticated
using (
  exists (
    select 1 from public.children c
    where c.id = activity_days.child_id
    and (
      c.parent_id = auth.uid()
      or (
        public.current_profile_role() in ('doctor', 'both')
        and c.clinic_id = public.current_profile_clinic()
      )
    )
  )
);

drop policy if exists "parents insert own child activity" on public.activity_days;
create policy "parents insert own child activity"
on public.activity_days for insert
to authenticated
with check (
  exists (
    select 1 from public.children c
    where c.id = activity_days.child_id
    and c.parent_id = auth.uid()
  )
);

drop policy if exists "parents update own child activity" on public.activity_days;
create policy "parents update own child activity"
on public.activity_days for update
to authenticated
using (
  exists (
    select 1 from public.children c
    where c.id = activity_days.child_id
    and c.parent_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.children c
    where c.id = activity_days.child_id
    and c.parent_id = auth.uid()
  )
);

drop policy if exists "parents delete own child activity" on public.activity_days;
create policy "parents delete own child activity"
on public.activity_days for delete
to authenticated
using (
  exists (
    select 1 from public.children c
    where c.id = activity_days.child_id
    and c.parent_id = auth.uid()
  )
);
