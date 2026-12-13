-- One row per logged workout. Exercises and sets live in one jsonb array:
-- a workout is always saved and deleted as a whole, so one row keeps it atomic.
create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  exercises jsonb not null check (jsonb_typeof(exercises) = 'array' and jsonb_array_length(exercises) > 0),
  created_at timestamptz not null default now()
);

-- History is always "my workouts, newest first"
create index workouts_user_id_date_idx on public.workouts (user_id, date desc);

alter table public.workouts enable row level security;

-- Each policy checks ownership, not just "is logged in"
create policy "Users can read their own workouts"
  on public.workouts for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own workouts"
  on public.workouts for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own workouts"
  on public.workouts for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Logged-out visitors get no access at all; logged-in users only what the app uses (no update yet)
revoke all on public.workouts from anon, authenticated;
grant select, insert, delete on public.workouts to authenticated;
