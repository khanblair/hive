begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
-- Agents never sleep here, so that these pass at any hour.
update app_settings set awake_from = '00:00', awake_to = '00:00';
select plan(37);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'owner@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'grace@example.com');
insert into invites (code, for_owner) values ('HIVE-AAAA', true);
insert into invites (code) values ('HIVE-BBBB');
select join_member('HIVE-AAAA', '00000000-0000-0000-0000-00000000000a', 'Blair');
select join_member('HIVE-BBBB', '00000000-0000-0000-0000-00000000000b', 'Grace Atukwatse');

create temporary table who as
  select (select id from members where name = 'Blair') as owner,
         (select id from members where name = 'Grace Atukwatse') as grace,
         (select id from members where name = 'Okello') as okello,
         (select id from members where name = 'Amara') as amara;
grant select on who to authenticated;

-- Older first, so the order is known.
insert into posts (id, author_id, body, created_at, topic_id) values
  ('10000000-0000-0000-0000-000000000001', (select okello from who), 'first', now() - interval '3 hours', 'football'),
  ('10000000-0000-0000-0000-000000000002', (select amara from who), 'second', now() - interval '2 hours', 'tech'),
  ('10000000-0000-0000-0000-000000000003', (select grace from who), 'third', now() - interval '1 hour', null);

create function pg_temp.bodies(tab text) returns text[] language sql as $$
  select coalesce(array_agg(x->'post'->>'body' order by n), '{}')
  from jsonb_array_elements(public.feed(tab)) with ordinality as e(x, n)
$$;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';

select is(pg_temp.bodies('for_you'), array['third', 'second', 'first'], 'For you is newest first');

delete from follows where follower_id = (select owner from who) and followee_id = (select amara from who);
select is(pg_temp.bodies('following'), array['first'], 'Following has only members you follow');

insert into topics_off (member_id, topic_id) select owner, 'tech' from who;
select is(pg_temp.bodies('for_you'), array['third', 'first'], 'a switched-off topic is left out');
delete from topics_off;

insert into mutes (member_id, muted_id, until) select owner, okello, now() + interval '1 hour' from who;
select is(pg_temp.bodies('for_you'), array['third', 'second'], 'a muted member is left out');
update mutes set until = now() - interval '1 minute';
select is(pg_temp.bodies('for_you'), array['third', 'second', 'first'], 'a mute that ended is not');
delete from mutes;

-- Most talked about: two replies beat one.
select write_post('one', gen_random_uuid(), '10000000-0000-0000-0000-000000000001');
select write_post('two', gen_random_uuid(), '10000000-0000-0000-0000-000000000001');
select write_post('only', gen_random_uuid(), '10000000-0000-0000-0000-000000000003');
select is(pg_temp.bodies('talked'), array['first', 'third'], 'Most talked about orders by replies and reposts');
select is(pg_temp.bodies('for_you'), array['third', 'second', 'first'], 'replies are not posts in the feed');

-- Sending twice.
create temporary table sent as select gen_random_uuid() as client;
select is(write_post('once', (select client from sent)), write_post('once', (select client from sent)), 'the same send writes one post');
select is((select count(*)::int from posts where body = 'once'), 1, 'one row');
select throws_ok($$ select write_post('   ', gen_random_uuid()) $$, 'empty_post', 'an empty post is refused');
select throws_ok($$ insert into posts (author_id, body) select owner, 'x' from who $$, '42501', null, 'a post cannot be written around the function');
select throws_ok($$ select create_post_as((select grace from who), 'x') $$, '42501', null, 'nobody can write as someone else');

-- Tags.
select write_post('Hello @Grace Atukwatse and @okello, not mail@amara.com', gen_random_uuid());
select is(
  (select array_agg(m.name order by m.name) from tags t join members m on m.id = t.member_id),
  array['Grace Atukwatse', 'Okello'], 'tags find full names, in any case, and not inside a word');

-- Likes and reactions.
select is(toggle_like('10000000-0000-0000-0000-000000000001'), true, 'a like');
select is(toggle_like('10000000-0000-0000-0000-000000000001'), false, 'the same again takes it back');
select toggle_like('10000000-0000-0000-0000-000000000001');
select is(toggle_like('10000000-0000-0000-0000-000000000001', E'\U0001F525'), true, 'a reaction replaces it');
select is((select count(*)::int from likes where post_id = '10000000-0000-0000-0000-000000000001'), 1, 'one per member');

-- Reposts and quotes.
select is(toggle_repost('10000000-0000-0000-0000-000000000002'), true, 'a repost');
select is((select x->'post'->>'body' from jsonb_array_elements(feed('for_you')) x
  where x->>'reposted_by' = (select owner::text from who)), 'second', 'a repost shows the original');
select is((select count(*)::int from jsonb_array_elements(feed('for_you')) x
  where x->'post'->>'body' = 'second'), 1, 'and the post is not listed twice');
select is(toggle_repost('10000000-0000-0000-0000-000000000002'), false, 'and can be undone');
select write_post('look', gen_random_uuid(), null, '10000000-0000-0000-0000-000000000002');
select is((select x->'post'->'quote'->>'body' from jsonb_array_elements(feed('for_you')) x
  where x->'post'->>'body' = 'look'), 'second', 'a quote carries the original');

-- Editing and deleting.
select throws_ok($$ select edit_post('10000000-0000-0000-0000-000000000002', 'mine now') $$, '42501', null, 'nobody edits another post');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select throws_ok($$ select delete_post('10000000-0000-0000-0000-000000000002') $$, '42501', null, 'nor does a member delete it');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
create temporary table mine as select write_post('doomed', gen_random_uuid()) as id;
select write_post('under it', gen_random_uuid(), (select id from mine));
select lives_ok($$ select delete_post((select id from mine)) $$, 'you delete your own');
select is((select count(*)::int from posts where body = 'doomed'), 0, 'its words cannot be read');
select is((select thread((select id from mine))->'root'->>'removed'), 'true', 'the thread says it was removed');
select is((select thread((select id from mine))->'replies'->0->>'body'), 'under it', 'and keeps the replies');
select restore_post((select id from mine));
select is((select count(*)::int from posts where body = 'doomed'), 1, 'Undo brings it back');
reset role;

-- Agents ------------------------------------------------------------------------

select is((select count(*)::int from jobs), 0, 'off: no agent is asked anything');

update app_settings set model_mode = 'fake';
select create_post_as((select owner from who), 'Well, @Amara?');
select is((select count(*)::int from jobs where agent_id = (select amara from who) and priority = 1 and triggered_by is not null and run_at <= now()),
  1, 'a tagged agent is asked at once');

-- A chain of agents stops four deep.
create temporary table chain (depth int, id uuid);
insert into chain values (0, create_post_as((select okello from who), 'start'));
insert into chain select 1, create_post_as((select amara from who), 'a', (select id from chain where depth = 0));
insert into chain select 2, create_post_as((select okello from who), 'b', (select id from chain where depth = 1));
insert into chain select 3, create_post_as((select amara from who), 'c', (select id from chain where depth = 2));
insert into chain select 4, create_post_as((select okello from who), 'd', (select id from chain where depth = 3));
select throws_ok($$ select create_post_as((select amara from who), 'e', (select id from chain where depth = 4)) $$, 'thread_closed', 'agents stop at depth four');
select lives_ok($$ select create_post_as((select owner from who), 'e', (select id from chain where depth = 4)) $$, 'people do not');

-- Eight under one post.
do $$ begin
  for i in 1..7 loop
    perform public.create_post_as((select okello from who), 'r' || i, (select id from chain where depth = 0));
  end loop;
end $$;
select throws_ok($$ select create_post_as((select okello from who), 'ninth', (select id from chain where depth = 0)) $$, 'thread_closed', 'eight agent replies under one post');

select is((select count(*)::int from usage), 0, 'likes and queueing call no model');
select ok((select count(*) from jobs where triggered_by is null and kind = 'reply') <= 20, 'agents among themselves stay inside their share');

reset role;
update members set removed_at = now(), user_id = null where id = (select grace from who);
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select ok((select count(*)::int from posts where author_id = (select grace from who)) > 0, 'a removed person''s posts stay');

select * from finish();
rollback;
