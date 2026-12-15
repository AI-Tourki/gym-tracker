-- One reusable photo per exercise or machine, matched by name.
-- WARNING: the app has no login, so anyone with the public key can upload or swap photos.
-- Add a login or a server-checked passcode before deploying.

-- The bucket enforces type and size itself, even for uploads that bypass the app
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('exercise-photos', 'exercise-photos', true, 1048576, array['image/jpeg']);

-- Upload only: no listing, overwriting or deleting. Public buckets serve files by URL without a policy.
create policy "Anyone can upload exercise photos"
  on storage.objects for insert to anon
  with check (bucket_id = 'exercise-photos');

create table public.exercise_photos (
  -- Lowercase exercise name with single spaces, so "Leg  Press" and "leg press" share a photo
  exercise_key text primary key check (char_length(exercise_key) between 1 and 100),
  -- File name in the bucket: a random uuid, so a replaced photo never shows a cached old one
  path text not null check (path ~ '^[0-9a-f-]{36}\.jpg$'),
  created_at timestamptz not null default now()
);

alter table public.exercise_photos enable row level security;

create policy "Anyone can read exercise photos"
  on public.exercise_photos for select to anon using (true);
create policy "Anyone can add exercise photos"
  on public.exercise_photos for insert to anon with check (true);
create policy "Anyone can replace exercise photos"
  on public.exercise_photos for update to anon using (true) with check (true);

revoke all on public.exercise_photos from anon, authenticated;
grant select, insert, update on public.exercise_photos to anon;
