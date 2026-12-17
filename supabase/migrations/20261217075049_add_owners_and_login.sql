-- The app has a login again: every workout and exercise photo belongs to one user.

-- Workouts. The database fills in the owner, so the app can't get it wrong.
-- No default for old rows on purpose: this fails instead of guessing if ownerless workouts exist.
alter table public.workouts
  add column user_id uuid not null default auth.uid() references auth.users (id) on delete cascade;

-- History is always "my workouts, newest first"
drop index public.workouts_date_idx;
create index workouts_user_id_date_idx on public.workouts (user_id, date desc);

drop policy "Anyone can read workouts" on public.workouts;
drop policy "Anyone can add workouts" on public.workouts;
drop policy "Anyone can delete workouts" on public.workouts;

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

-- summary and user_id are left out, so users can't fake a summary or pick another owner
revoke all on public.workouts from anon, authenticated;
grant select, delete, insert (id, date, exercises, photo_url) on public.workouts to authenticated;

-- Exercise photos. The shared ones have no owner, so their links go; the files stay in storage.
delete from public.exercise_photos;
alter table public.exercise_photos
  add column user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  drop constraint exercise_photos_pkey,
  add primary key (user_id, exercise_key);

drop policy "Anyone can read exercise photos" on public.exercise_photos;
drop policy "Anyone can add exercise photos" on public.exercise_photos;
drop policy "Anyone can replace exercise photos" on public.exercise_photos;

create policy "Users can read their own exercise photos"
  on public.exercise_photos for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can add their own exercise photos"
  on public.exercise_photos for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can replace their own exercise photos"
  on public.exercise_photos for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.exercise_photos from anon, authenticated;
grant select, insert, update on public.exercise_photos to authenticated;

-- Uploads need a login. The buckets stay public: anyone with a photo's exact link can open it.
drop policy "Anyone can upload exercise photos" on storage.objects;
drop policy "Anyone can upload progress photos" on storage.objects;
create policy "Users can upload photos"
  on storage.objects for insert to authenticated
  with check (bucket_id in ('exercise-photos', 'progress-photos'));
