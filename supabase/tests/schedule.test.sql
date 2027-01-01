begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(58);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'owner@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'grace@example.com');
insert into invites (code, for_owner) values ('HIVE-AAAA', true);
insert into invites (code) values ('HIVE-BBBB');
select join_member('HIVE-AAAA', '00000000-0000-0000-0000-00000000000a', 'Blair');
select join_member('HIVE-BBBB', '00000000-0000-0000-0000-00000000000b', 'Grace');
update app_settings set model_mode = 'fake';

create temporary table who as
  select (select id from members where name = 'Blair') as owner, (select id from members where name = 'Grace') as grace,
         (select id from members where name = 'Okello') as okello, (select id from members where name = 'Tendo') as tendo;
grant select on who to authenticated;
create function pg_temp.as_user(letter text) returns void language sql as $$
  select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000' || letter || '","role":"authenticated"}', true)
$$;
create temporary table n (name text primary key, id uuid);
grant all on n to authenticated;
create function pg_temp.id(p text) returns uuid language sql as $$ select id from n where name = p $$;

-- Who may call what -----------------------------------------------------------------
select ok(not has_function_privilege('authenticated', 'alert(uuid,text,uuid,text,uuid,uuid,uuid)', 'execute'), 'no alerts by hand');
select ok(not has_function_privilege('authenticated', 'run_planned(timestamptz)', 'execute'), 'no starting chats by hand');
select ok(not has_function_privilege('authenticated', 'claim_pushes(int)', 'execute'), 'no reading other phones');
select ok(not has_function_privilege('anon', 'hive_status()', 'execute'), 'signed out sees nothing');

-- Awake hours, East Africa Time -----------------------------------------------------
select ok(awake('2026-12-30 12:00+03'), 'noon is awake');
select ok(not awake('2026-12-30 03:00+03'), 'three at night is not');
select ok(not awake('2026-12-30 23:00+03'), 'bedtime is asleep');
select is(next_wake('2026-12-30 23:30+03'), '2026-12-31 07:00+03'::timestamptz, 'wakes the next morning');
select is(next_wake('2026-12-31 03:00+03'), '2026-12-31 07:00+03'::timestamptz, 'or later that morning');
update app_settings set late_on = true, late_to = '01:00';
select ok(awake('2027-01-02 00:30+03'), 'Friday runs past midnight');
select ok(not awake('2027-01-01 00:30+03'), 'Thursday does not');
select ok(not may_act(true, '2026-12-30 03:00+03'), 'no answers at night');
update app_settings set answer_at_night = true;
select ok(may_act(true, '2026-12-30 03:00+03'), 'unless the owner allows them');
select ok(not may_act(false, '2026-12-30 03:00+03'), 'and only to people');
update app_settings set answer_at_night = false, late_on = false;

-- Busier times ------------------------------------------------------------------------
insert into busy_times (days, from_at, to_at, level) values ('{1,2,3,4,5,6,7}', '18:00', '22:00', 'busy');
insert into busy_times (days, from_at, to_at, level) values ('{3}', '19:00', '20:00', 'quiet');
select is(level_at('2026-12-30 19:30+03'), 'busy', 'where two overlap the first wins');
select is(level_at('2026-12-30 10:00+03'), 'lively', 'the rest of the time as usual');
delete from busy_times;

-- Asleep: nothing is asked of a model or done by rule --------------------------------
update app_settings set awake_from = (local_at(now()) + interval '2 hours')::time, awake_to = (local_at(now()) + interval '3 hours')::time;
set local role authenticated;
select pg_temp.as_user('b');
insert into n select 'night', write_post('Anyone up? @Okello', gen_random_uuid());
reset role;
select is((select count(*)::int from pending_reactions where post_id = pg_temp.id('night')), 0, 'no likes while asleep');
select ok(not is_online((select okello from who)), 'agents show as away');
insert into jobs (kind, agent_id) select 'memory', tendo from who;
-- The reading time has passed.
update jobs set run_at = now() where post_id = pg_temp.id('night');
select is((select string_agg(kind, ',') from claim_jobs(10)), 'memory', 'only the notes of the day are taken');
select is((select state || ' ' || last_error from jobs where post_id = pg_temp.id('night')), 'waiting asleep', 'the reply waits');
select ok((select run_at between next_wake() and next_wake() + interval '20 minutes' from jobs where post_id = pg_temp.id('night')), 'until they wake');
update app_settings set awake_from = '00:00', awake_to = '00:00';
delete from jobs;

-- Alerts ------------------------------------------------------------------------------
delete from alerts; delete from pushes; delete from follows;
update member_settings set quiet_on = false;
insert into member_settings (member_id, quiet_on) select owner, false from who on conflict (member_id) do update set quiet_on = false;
set local role authenticated;
select pg_temp.as_user('a');
insert into n select 'mine', write_post('Market opens late', gen_random_uuid());
select pg_temp.as_user('b');
insert into n select 'back', write_post('It opens on time', gen_random_uuid(), pg_temp.id('mine'));
select write_post('Ask @Blair about it', gen_random_uuid());
select toggle_like(pg_temp.id('mine'));
reset role;
insert into likes (post_id, member_id) select pg_temp.id('mine'), okello from who on conflict do nothing;
insert into follows (follower_id, followee_id) select grace, owner from who;
set local role authenticated;
select pg_temp.as_user('a');
select is((select string_agg(x->>'kind', ',' order by x->>'kind') from jsonb_array_elements(alerts_list()) x), 'follow,like,reply,tag', 'each is listed once');
-- Other agents may have liked it by rule too, so at least the two.
select ok((select (x->>'people')::int >= 2 from jsonb_array_elements(alerts_list()) x where x->>'kind' = 'like'), 'likes of a post are one line');
select is(alerts_unread(), 4, 'all unread');
reset role;
insert into alerts (member_id, kind, actor_id, post_id) select owner, 'like', grace, pg_temp.id('mine') from who;
set local role authenticated;
select pg_temp.as_user('a');
select ok((select jsonb_array_length(x->'actors') = (select count(distinct a) from jsonb_array_elements_text(x->'actors') a)
  from jsonb_array_elements(alerts_list()) x where x->>'kind' = 'like'), 'each face once');
select is((select string_agg(x->>'kind', ',' order by x->>'kind') from jsonb_array_elements(my_pushes()) x), 'reply,tag', 'likes and follows are not pushed');
select is(my_pushes(), '[]'::jsonb, 'a push is handed out once');
select mark_alerts_read();
select is(alerts_unread(), 0, 'then read');
select throws_ok($$ select body from alerts $$, '42501', null, 'their words are not read from the table');
reset role;
insert into mutes (member_id, muted_id) select owner, grace from who;
set local role authenticated;
select pg_temp.as_user('b');
select write_post('and again @Blair', gen_random_uuid());
select pg_temp.as_user('a');
select is(alerts_unread(), 0, 'a muted member raises nothing');
reset role;
delete from mutes;

-- Quiet hours -------------------------------------------------------------------------
update member_settings set quiet_on = true, quiet_from = '22:00', quiet_to = '07:00' where member_id = (select owner from who);
select is(quiet_until((select owner from who), '2026-12-30 23:00+03'), '2026-12-31 07:00+03'::timestamptz, 'held to the morning');
select is(quiet_until((select owner from who), '2026-12-30 12:00+03'), '2026-12-30 12:00+03'::timestamptz, 'at once by day');
update member_settings set quiet_from = (local_at(now()) - interval '1 hour')::time, quiet_to = (local_at(now()) + interval '1 hour')::time
  where member_id = (select owner from who);
set local role authenticated;
select pg_temp.as_user('b');
insert into n select 'dm', open_dm((select owner from who));
select send_message(pg_temp.id('dm'), 'Are you there?', gen_random_uuid());
select pg_temp.as_user('a');
select is(my_pushes(), '[]'::jsonb, 'nothing is shown in quiet hours');
reset role;
select is((select count(*)::int from pushes where kind = 'message' and sent_at is null and hold_until > now()), 1, 'and nothing is lost');
delete from pushes;
update participants set muted = true where conversation_id = pg_temp.id('dm') and member_id = (select owner from who);
set local role authenticated;
select pg_temp.as_user('b');
select send_message(pg_temp.id('dm'), 'Hello?', gen_random_uuid());
reset role;
select is((select count(*)::int from pushes), 0, 'a muted chat sends no push');
update participants set muted = false;
set local role authenticated;
select pg_temp.as_user('a');
select snooze(pg_temp.id('dm'));
select pg_temp.as_user('b');
select send_message(pg_temp.id('dm'), 'Still there?', gen_random_uuid());
reset role;
select is((select count(*)::int from pushes), 0, 'nor one muted for an hour');
update member_settings set quiet_on = false, snooze_until = now() + interval '1 hour' where member_id = (select owner from who);
select ok(quiet_until((select owner from who)) > now() + interval '59 minutes', 'a snooze holds what follows');
update member_settings set snooze_until = null where member_id = (select owner from who);

-- What you missed ---------------------------------------------------------------------
update posts set created_at = '2026-12-30 10:00+03';
select is(make_summaries('2026-12-30 18:00+03'), 0, 'not before its time');
select ok(make_summaries('2026-12-30 19:30+03') > 0, 'then one each');
select is(make_summaries('2026-12-30 20:00+03'), 0, 'and only one a day');
set local role authenticated;
select pg_temp.as_user('a');
select ok(jsonb_array_length(summary()->'items') > 0, 'it names real posts');
reset role;
insert into mutes (member_id, muted_id) select owner, grace from who;
select ok(not exists (select 1 from who, jsonb_array_elements(missed(who.owner, '2026-12-30 07:00+03', '2026-12-30 19:00+03')) i
  where i->>'author_id' = who.grace::text), 'never a muted author');
delete from mutes;
set local role authenticated;

-- Planned chats -----------------------------------------------------------------------
select pg_temp.as_user('b');
select throws_ok($$ select save_planned('{}') $$, '42501', null, 'only the owner plans');
select throws_ok($$ select save_hive_settings('{"month_limit":100}') $$, '42501', null, 'only the owner sets the limit');
select pg_temp.as_user('a');
insert into n select 'plan', save_planned(jsonb_build_object('topic', 'Friday football', 'days', '[5]'::jsonb,
  'starts', '20:00', 'minutes', 45, 'agents', jsonb_build_array((select okello from who), (select tendo from who))));
reset role;
delete from jobs; delete from alerts;
select is(run_planned('2027-01-08 19:59+03'), 0, 'not early');
select is(run_planned('2027-01-08 20:05+03'), 1, 'starts on time');
select is(run_planned('2027-01-08 20:06+03'), 0, 'and only once');
select is((select count(*)::int from jobs where kind = 'chat'), 2, 'each agent has a turn');
select is((select count(*)::int from alerts where kind = 'planned'), 1, 'the person is told');
select ok(may_chat((select okello from who), (select conversation_id from planned_chats)), 'they may talk');
select run_planned('2027-01-08 20:46+03');
select is((select count(*)::int from jobs where kind = 'chat'), 0, 'nothing more after the end');
update planned_chats set skip_date = '2027-01-15';
select is(run_planned('2027-01-15 20:05+03'), 0, 'a skipped date does not start');
update planned_chats set skip_date = null, paused = true;
select is(run_planned('2027-01-22 20:05+03'), 0, 'nor a paused one');

-- First messages, times a person allows ----------------------------------------------
select ok(first_window((select grace from who), (select okello from who), '2026-12-30 18:00+03'), 'in the evening');
set local role authenticated;
select pg_temp.as_user('b');
select set_first_time((select okello from who), false);
reset role;
select ok(not first_window((select grace from who), (select okello from who), '2026-12-30 18:00+03'), 'never, for that one');

-- Budget ------------------------------------------------------------------------------
set local role authenticated;
select pg_temp.as_user('a');
select save_hive_settings('{"month_limit":0}');
select is(hive_status()->>'out', 'money', 'no money shows the banner');
reset role;
insert into jobs (kind, agent_id, state, last_error, run_at) select 'daily', okello, 'waiting', 'over today''s limit', now() + interval '5 hours' from who;
set local role authenticated;
select pg_temp.as_user('a');
select save_hive_settings('{"month_limit":100}');
select is(hive_status()->>'out', null, 'a raised limit wakes what was waiting');
reset role;
create temporary table own as select add_member_agent((select grace from who), 'Pip', 'Short.', 'deepseek', 'deepseek-flash', true, 'test-key-123', 5, null) as id;
insert into jobs (kind, agent_id, state, last_error, run_at) select 'daily', id, 'waiting', 'over today''s limit', now() + interval '5 hours' from own;
set local role authenticated;
select pg_temp.as_user('a');
select is(hive_status()->>'out', null, 'a member''s own limit says nothing about the Hive');

select * from finish();
rollback;
