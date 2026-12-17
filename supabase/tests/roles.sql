-- Checks the role rules with made-up users. Paste into the Supabase SQL editor: it fails loudly on a
-- broken rule, and the rollback at the end leaves nothing behind.
begin;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-00000000000a', 'admin@roles.test', '{}'),
  ('00000000-0000-4000-8000-00000000000b', 'member@roles.test', '{"role": "admin"}');
do $$ begin
  assert (select count(*) from public.profiles where email like '%@roles.test' and role = 'member') = 2,
    'new accounts should be members, whatever their sign-up data says';
end $$;
update public.profiles set role = 'admin' where email = 'admin@roles.test';
insert into public.workouts (id, date, exercises, user_id) values
  ('00000000-0000-4000-8000-0000000000a1', '2026-01-01', '[{"id":"1","name":"Squat","sets":[{"reps":1,"weight":1}]}]', '00000000-0000-4000-8000-00000000000a'),
  ('00000000-0000-4000-8000-0000000000b1', '2026-01-01', '[{"id":"1","name":"Squat","sets":[{"reps":1,"weight":1}]}]', '00000000-0000-4000-8000-00000000000b');

set local role authenticated;

-- Member
set local request.jwt.claims = '{"sub": "00000000-0000-4000-8000-00000000000b", "role": "authenticated"}';
do $$ begin
  assert (select count(*) from public.workouts) = 1, 'a member should see only their own workout';
  assert (select count(*) from public.profiles) = 1, 'a member should see only their own profile';
  begin
    update public.profiles set role = 'admin';
    raise exception 'a member changed a role';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Admin
set local request.jwt.claims = '{"sub": "00000000-0000-4000-8000-00000000000a", "role": "authenticated"}';
do $$ declare deleted int; begin
  assert (select count(*) from public.workouts where id in
    ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000b1')) = 2, 'an admin should see every workout';
  assert (select count(*) from public.profiles where email like '%@roles.test') = 2, 'an admin should see every profile';
  delete from public.workouts where id = '00000000-0000-4000-8000-0000000000b1';
  get diagnostics deleted = row_count;
  assert deleted = 0, 'an admin should not delete a member''s workout';
  begin
    update public.profiles set role = 'admin';
    raise exception 'an admin changed a role from the website';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Signed out
set local role anon;
do $$ begin
  begin
    perform 1 from public.profiles;
    raise exception 'a signed-out visitor read profiles';
  exception when insufficient_privilege then null;
  end;
end $$;

reset role;
rollback;
select 'role rules OK' as result;
