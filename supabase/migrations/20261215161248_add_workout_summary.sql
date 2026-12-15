-- AI summary of the session, written by the workout-summary edge function. Empty until it has run.
alter table public.workouts
  add column summary text check (char_length(summary) between 1 and 1000);

-- Visitors may fill every column except summary, so nobody can add a fake one with the public key.
-- They have no update permission either; the function writes with the secret key.
revoke insert on public.workouts from anon;
grant insert (id, date, exercises, photo_url) on public.workouts to anon;
