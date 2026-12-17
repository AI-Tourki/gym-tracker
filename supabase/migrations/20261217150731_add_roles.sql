-- Two roles: members see their own workouts, admins can also read (never change) everyone's.

-- Not reachable through the API, unlike "public"
create schema if not exists private;
grant usage on schema private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- Read only: without insert, update or delete, nobody can change a role from the website
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

-- security definer: a policy on profiles that reads profiles itself would loop forever
create function private.is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin') $$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

create policy "Users can read their own profile, admins all"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()));

-- Adding and deleting stay owner-only; only reading widens for admins
drop policy "Users can read their own workouts" on public.workouts;
create policy "Users can read their own workouts, admins all"
  on public.workouts for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

-- Every account gets a profile. The role is never taken from sign-up data, which the user controls
create function private.sync_profile() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;
revoke all on function private.sync_profile() from public;

create trigger sync_profile
  after insert or update of email on auth.users
  for each row execute function private.sync_profile();

insert into public.profiles (id, email, created_at) select id, email, created_at from auth.users;
