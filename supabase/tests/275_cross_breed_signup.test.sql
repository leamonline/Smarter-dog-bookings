begin;
create extension if not exists pgtap with schema extensions;
select plan(8);
select ok(has_function_privilege('authenticated', 'public.submit_customer_signup(jsonb,jsonb)', 'execute'),
  'authenticated customers can submit a signup');
select ok(not has_function_privilege('anon', 'public.submit_customer_signup(jsonb,jsonb)', 'execute'),
  'anonymous callers cannot submit a signup');
select ok(not exists (
  select from pg_proc p, lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
  where p.oid = 'public.submit_customer_signup(jsonb,jsonb)'::regprocedure
    and a.grantee = 0 and a.privilege_type = 'EXECUTE'
), 'PUBLIC has no signup execution grant');

set local session_replication_role = replica;

insert into auth.users (id)
values ('27500000-0000-4000-8000-000000000042');

-- The portal shell created when the customer verified their number.
insert into public.humans (id, name, surname, phone, address, source, approved_at, customer_user_id)
values (
  '27500000-0000-4000-8000-000000000002',
  'New member', 'Pending 7700900275', '+447700900275', null, 'self_signup', null,
  '27500000-0000-4000-8000-000000000042'
);

set local session_replication_role = default;

select set_config(
  'request.jwt.claims',
  '{"sub":"27500000-0000-4000-8000-000000000042","role":"authenticated"}',
  true
);
set local role authenticated;

select throws_ok(
  $$select public.submit_customer_signup('{"name":"Mix","surname":"Signup","address":"275 Test Road"}',
    '[{"name":"Mix","breed":"Cross Breed","parents":["Maltese","maltese"]}]')$$,
  'P0001', 'Choose two breeds or supply a photograph and estimated size.', 'duplicates cannot satisfy the minimum'
);
select throws_ok(
  $$select public.submit_customer_signup('{"name":"Mix","surname":"Signup","address":"275 Test Road"}',
    '[{"name":"Mix","breed":"Cross Breed","size":"small"}]')$$,
  'P0001', 'Choose two breeds or supply a photograph and estimated size.', 'size alone is insufficient'
);
select lives_ok(
  $$select public.submit_customer_signup('{"name":"Mix","surname":"Signup","address":"275 Test Road"}',
    '[{"name":"Known","breed":"Cross Breed","parents":["Maltese","Pomeranian"]},
      {"name":"Rescue","breed":"Cross Breed","size":"medium","signup_photo":"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD5/ooooA//2Q=="}]')$$,
  'both routes can be submitted together'
);
reset role;
select is((select breed from public.dogs where human_id='27500000-0000-4000-8000-000000000002' and name='Known'),
  'Maltese x Pomeranian', 'selected breeds saved against the correct dog');
select ok(exists(select from public.dogs d join public.signup_dog_photos p on p.dog_id=d.id
  where d.human_id='27500000-0000-4000-8000-000000000002' and d.name='Rescue'
  and d.size is null and d.reported_size='medium' and p.photo='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD5/ooooA//2Q=='),
  'review photo and estimate saved together, pending size confirmation');
select * from finish();
rollback;
