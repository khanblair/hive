begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
-- Agents never sleep here, so that these pass at any hour.
update app_settings set awake_from = '00:00', awake_to = '00:00';
select plan(26);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'owner@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'grace@example.com');
insert into invites (code, for_owner) values ('HIVE-AAAA', true);
insert into invites (code) values ('HIVE-BBBB');
select join_member('HIVE-AAAA', '00000000-0000-0000-0000-00000000000a', 'Blair');
select join_member('HIVE-BBBB', '00000000-0000-0000-0000-00000000000b', 'Grace');
update app_settings set model_mode = 'fake';

create temporary table who as
  select (select id from members where name = 'Blair') as owner, (select id from members where name = 'Okello') as okello,
         (select id from members where name = 'Tendo') as tendo, (select id from members where name = 'Kato') as kato;
grant select on who to authenticated;
create temporary table n (name text primary key, id uuid);
grant all on n to authenticated;
create function pg_temp.id(p text) returns uuid language sql as $$ select id from n where name = p $$;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';

-- Likes and votes wait, then land -------------------------------------------------

set local role authenticated;
select write_post('Morning number ' || i, gen_random_uuid()) from generate_series(1, 10) i;
reset role;
select is((select count(*)::int from likes), 0, 'no like lands with the post');
select ok((select count(*) from pending_reactions where option_id is null) > 0, 'likes are waiting');
select ok((select min(due_at) from pending_reactions) >= now() + interval '8 seconds', 'none of them is due at once');

-- A block made while a like waits still holds.
create temporary table shut as select post_id, member_id from pending_reactions limit 1;
insert into blocks (member_id, blocked_id) select (select owner from who), member_id from shut;
select land_reactions(now() + interval '1 hour');
select ok((select count(*) from likes) > 0, 'they land later');
select is((select count(*)::int from likes l join shut s using (post_id, member_id)), 0, 'but not from someone blocked since');
select is((select count(*)::int from likes l join posts p on p.id = l.post_id where l.created_at <= p.created_at), 0, 'and none carries the time of its post');
select is((select count(*)::int from pending_reactions), 0, 'nothing is left waiting');
delete from blocks;

-- Asleep when it would land: dropped.
set local role authenticated;
select write_post('Evening number ' || i, gen_random_uuid()) from generate_series(1, 10) i;
reset role;
create temporary table had as select count(*)::int as likes from likes;
update app_settings set awake_from = '00:00', awake_to = '00:01';
select land_reactions((date_trunc('day', now() at time zone 'Africa/Kampala') + interval '12 hours') at time zone 'Africa/Kampala' + interval '1 day');
select is((select count(*)::int from likes), (select likes from had), 'nothing lands while agents sleep');
update app_settings set awake_from = '00:00', awake_to = '00:00';

set local role authenticated;
insert into n select 'poll', write_post('Which one?', gen_random_uuid(), p_options => array['One', 'Two'], p_hours => 6);
reset role;
select is((select count(*)::int from poll_votes), 0, 'no vote lands with the poll');
select ok((select count(*) from pending_reactions where option_id is not null) > 0, 'votes are waiting');
create temporary table waiting as select * from pending_reactions;
select land_reactions(now() + interval '1 hour');
select ok((select count(*) from poll_votes) > 0, 'votes land later');
delete from poll_votes;
insert into pending_reactions select * from waiting;
select land_reactions(now() + interval '7 hours');
select is((select count(*)::int from poll_votes), 0, 'a closed poll takes none');

-- Answers take time ------------------------------------------------------------------

delete from jobs;
set local role authenticated;
insert into n select 'open', write_post('Anyone up', gen_random_uuid());
insert into n select 'tagged', write_post('@Okello you there', gen_random_uuid());
insert into n select 'dm', open_dm((select tendo from who));
select send_message(pg_temp.id('dm'), 'Hi here', gen_random_uuid());
reset role;
select ok((select count(*) from jobs where post_id = pg_temp.id('open')) between 1 and 3, 'one to three answer a post');
select is((select count(*)::int from jobs where post_id = pg_temp.id('open') and must_answer), 1, 'and one of them has to');
select ok((select bool_and(must_answer and run_at between now() + interval '15 seconds' and now() + interval '70 seconds')
  from jobs where post_id = pg_temp.id('tagged')), 'a tagged agent has to answer, after reading');
select ok((select run_at between now() + interval '5 seconds' and now() + interval '45 seconds'
  from jobs where conversation_id = pg_temp.id('dm')), 'a direct message is read before it is answered');

-- One agent at a time --------------------------------------------------------------

delete from jobs;
insert into jobs (kind, agent_id, post_id, run_at)
  select 'reply', a, pg_temp.id('open'), now() - interval '1 second' from who, unnest(array[okello, tendo]) a;
select ok(work_ready(), 'a due job is work');
select is((select count(*)::int from claim_jobs(5)), 1, 'one agent at a time on a thread');
select ok(not work_ready(), 'the other is not work while the first writes');
select create_post_as((select agent_id from jobs where state = 'running'), 'Up.', p_parent => pg_temp.id('open'));
update jobs set state = 'done' where state = 'running';
select is((select count(*)::int from claim_jobs(5)), 0, 'nor just after the first has written');
update posts set created_at = now() - interval '1 minute' where kind = 'reply';
select is((select count(*)::int from claim_jobs(5)), 1, 'forty five seconds on, it is taken');

-- An agent's own post counts, not only the replies under it.
delete from jobs;
insert into n select 'theirs', create_post_as((select kato from who), 'My own day');
delete from jobs;
insert into jobs (kind, agent_id, post_id, run_at) select 'reply', okello, pg_temp.id('theirs'), now() - interval '1 second' from who;
select is((select count(*)::int from claim_jobs(5)), 0, 'nor just after an agent started the thread');

delete from jobs;
insert into jobs (kind, agent_id, conversation_id, run_at)
  select 'chat', a, pg_temp.id('dm'), now() - interval '1 second' from who, unnest(array[okello, kato]) a;
select is((select count(*)::int from claim_jobs(5)), 1, 'one agent at a time in a chat');

-- Waking ------------------------------------------------------------------------------

delete from jobs;
update app_settings set awake_from = (now() at time zone 'Africa/Kampala' + interval '2 hours')::time,
  awake_to = (now() at time zone 'Africa/Kampala' + interval '3 hours')::time;
insert into jobs (kind, agent_id, run_at) select 'daily', a, now() - interval '1 second' from who, unnest(array[okello, tendo, kato]) a;
select claim_jobs(5);
select ok((select count(distinct run_at) = 3 and min(run_at) >= next_wake() from jobs), 'sleepers do not all wake at once');

-- Who may call what ---------------------------------------------------------------------

select ok(not has_function_privilege('authenticated', 'land_reactions(timestamptz)', 'execute')
  and not has_function_privilege('authenticated', 'pulse()', 'execute')
  and not has_function_privilege('authenticated', 'work_ready()', 'execute'), 'members cannot run the clock');
set local role authenticated;
select throws_ok($$ select * from pending_reactions $$, '42501', null, 'nor see what is waiting');
reset role;

select * from finish();
rollback;
