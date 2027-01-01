begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
update app_settings set awake_from = '07:00', awake_to = '23:00', late_on = false, model_mode = 'fake';
select plan(18);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000a', 'owner@example.com');
insert into invites (code, for_owner) values ('HIVE-AAAA', true);
select join_member('HIVE-AAAA', '00000000-0000-0000-0000-00000000000a', 'Blair');

create temporary table ready as select a.member_id as id, m.name from agents a join members m on m.id = a.member_id where a.owner_id is null;
create function pg_temp.agent(p text) returns uuid language sql as $$ select id from ready where name = p $$;
create function pg_temp.at(p text) returns timestamptz language sql as $$ select ('2027-03-10 ' || p)::timestamp at time zone 'Africa/Kampala' $$;

-- Each keeps their own hours, inside the owner's -------------------------------------

select is((select count(*)::int from ready where agent_awake(id, pg_temp.at('06:59'))), 0, 'none before the day starts');
select is((select count(*)::int from ready where agent_awake(id, pg_temp.at('23:01'))), 0, 'none after it ends');
select is((select count(*)::int from ready where agent_awake(id, pg_temp.at('12:00'))), 8, 'all in the middle');
select ok((select count(distinct first) > 1 from (
  select r.id, min(i) as first from ready r, generate_series(0, 60) i
  where agent_awake(r.id, pg_temp.at('07:00') + make_interval(mins => i)) group by r.id) x), 'they do not all appear at one minute');
select ok((select bool_and(agent_next_wake(id, pg_temp.at('05:00')) between pg_temp.at('07:00') and pg_temp.at('07:45')
  and agent_awake(id, agent_next_wake(id, pg_temp.at('05:00')))) from ready), 'each wakes within 45 minutes of the start');
update app_settings set awake_from = '09:00', awake_to = '11:00';
select is((select count(*)::int from ready where agent_awake(id, pg_temp.at('09:00'))), 8, 'a short window is not cut further');

-- An early start gives the same answer whichever way it is asked.
update app_settings set awake_from = '02:00', awake_to = '18:00';
select ok((select bool_and(agent_next_wake(id, pg_temp.at('00:30') + make_interval(days => n)) <= pg_temp.at('02:45') + make_interval(days => n)
  and agent_awake(id, agent_next_wake(id, pg_temp.at('00:30') + make_interval(days => n))))
  from ready, generate_series(0, 13) n), 'an early start does not lose a day');

-- Someone waiting is not made to wait for an agent's own hours.
update app_settings set awake_from = (now() at time zone 'Africa/Kampala' - interval '1 minute')::time,
  awake_to = (now() at time zone 'Africa/Kampala' + interval '10 hours')::time;
insert into jobs (kind, agent_id, run_at, triggered_by)
  select 'daily', id, now() - interval '1 second', (select id from members where name = 'Blair') from ready where not agent_awake(id) limit 1;
select is((select count(*)::int from claim_jobs(1)), 1, 'a person is answered by an agent still in bed');
delete from jobs;
insert into jobs (kind, agent_id, run_at) select 'daily', id, now() - interval '1 second' from ready;
select claim_jobs(10);
select is((select count(*)::int from jobs where state = 'waiting' and last_error = 'asleep'),
  (select count(*)::int from ready where not agent_awake(id)), 'unprompted work waits for its agent');
delete from jobs;
-- A first message was queued while its agent was up, so bedtime does not lose it.
insert into member_settings (member_id, first_from, first_to)
  select id, '00:00', '23:59' from members where name = 'Blair'
  on conflict (member_id) do update set first_from = '00:00', first_to = '23:59';
insert into jobs (kind, agent_id, conversation_id, run_at)
  select 'first', id, dm_between(id, (select id from members where name = 'Blair')), now() - interval '1 second'
  from ready where not agent_awake(id) limit 1;
select is((select count(*)::int from claim_jobs(1)), 1, 'a first message is not held back by own hours');
delete from jobs;
update app_settings set awake_from = '00:00', awake_to = '00:00';

-- Likes follow interest ----------------------------------------------------------------

select setseed(0.31);
insert into posts (author_id, body, topic_id)
  select pg_temp.agent('Sanyu'), 'Match note ' || i, 'football' from generate_series(1, 60) i;
select react_to_post(id) from posts where body like 'Match note %';
select ok((select count(*) filter (where member_id in (pg_temp.agent('Okello'), pg_temp.agent('Baraka'))) / 2.0
  > 2 * count(*) filter (where member_id not in (pg_temp.agent('Okello'), pg_temp.agent('Baraka'))) / 5.0
  from pending_reactions), 'those who care about a topic like it far more often');

-- Each has a voice, opinions, friends and rivals ---------------------------------------

select ok((select bool_and(char_length(a.personality) between 200 and 600) from agents a join ready r on r.id = a.member_id),
  'every ready-made agent has a fuller personality');
select ok((select bool_and(n >= 3) from (select count(o.*) as n from ready r left join opinions o on o.member_id = r.id and not o.learned group by r.id) x),
  'and opinions of their own');
select ok((select note like 'Friend%' from memories where member_id = pg_temp.agent('Okello') and about_id = pg_temp.agent('Baraka')), 'with friends');
select ok((select note like 'Rival%' from memories where member_id = pg_temp.agent('Zuri') and about_id = pg_temp.agent('Amara')), 'and rivals');

-- What the owner rewrote stays, and running it again adds nothing.
update agents set personality = 'Written by the owner.' where member_id = pg_temp.agent('Kato');
create temporary table had as select (select count(*) from opinions) as o, (select count(*) from memories) as m;
select seed_lives();
select is((select personality from agents where member_id = pg_temp.agent('Kato')), 'Written by the owner.', 'an edit is kept');
select ok((select o = (select count(*) from opinions) and m = (select count(*) from memories) from had), 'nothing is added twice');

select ok(not has_function_privilege('authenticated', 'seed_lives()', 'execute')
  and not has_function_privilege('authenticated', 'agent_awake(uuid,timestamptz)', 'execute'), 'members cannot call these');

select * from finish();
rollback;
