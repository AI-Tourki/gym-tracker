-- One optional progress photo per workout.
-- WARNING: the bucket is public and the app has no login, so anyone can see and upload these photos.
-- Add a login and a private bucket before storing personal photos.

-- The bucket enforces type and size itself, even for uploads that bypass the app
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('progress-photos', 'progress-photos', true, 5242880, array['image/webp', 'image/jpeg']);

-- Upload only: no listing, overwriting or deleting. Public buckets serve files by URL without a policy.
create policy "Anyone can upload progress photos"
  on storage.objects for insert to anon
  with check (bucket_id = 'progress-photos');

-- Empty when the workout has no photo. Only links to our own bucket are accepted: anyone can add rows
-- with the public key, and a link to another site could show visitors anything.
alter table public.workouts
  add column photo_url text check (
    photo_url ~ '^https://rszluluwvyhqyivbgucu\.supabase\.co/storage/v1/object/public/progress-photos/[0-9a-f-]{36}\.(webp|jpg)$'
  );
