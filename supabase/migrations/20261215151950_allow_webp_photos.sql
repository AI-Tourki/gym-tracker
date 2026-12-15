-- The browser now uploads WebP (smaller). JPEG stays allowed: some browsers can't create WebP,
-- and photos uploaded earlier are JPEG.
update storage.buckets
set allowed_mime_types = array['image/webp', 'image/jpeg']
where id = 'exercise-photos';

alter table public.exercise_photos
  drop constraint exercise_photos_path_check,
  add constraint exercise_photos_path_check check (path ~ '^[0-9a-f-]{36}\.(webp|jpg)$');
