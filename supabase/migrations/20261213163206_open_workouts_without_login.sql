-- The app has no login: one shared workout log that every visitor can read, add to and delete from.
-- WARNING: anyone with the site URL or the public key can read or delete every row.

drop policy "Users can read their own workouts" on public.workouts;
drop policy "Users can add their own workouts" on public.workouts;
drop policy "Users can delete their own workouts" on public.workouts;

-- No users anymore, so no owner column (the index on it goes with it)
alter table public.workouts drop column user_id;
create index workouts_date_idx on public.workouts (date desc);

-- RLS stays on, so access is exactly what these policies allow: read, add, delete. No edits.
create policy "Anyone can read workouts" on public.workouts for select to anon using (true);
create policy "Anyone can add workouts" on public.workouts for insert to anon with check (true);
create policy "Anyone can delete workouts" on public.workouts for delete to anon using (true);

revoke all on public.workouts from anon, authenticated;
grant select, insert, delete on public.workouts to anon;
