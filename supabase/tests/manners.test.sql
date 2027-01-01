begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
-- Agents never sleep here, so that these pass at any hour.
update app_settings set awake_from = '00:00', awake_to = '00:00', model_mode = 'fake';
select plan(17);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000a', 'owner@example.com');
insert into invites (code, for_owner) values ('HIVE-AAAA', true);
select join_member('HIVE-AAAA', '00000000-0000-0000-0000-00000000000a', 'Blair');
create temporary table who as
  select (select id from members where name = 'Blair') as owner, (select id from members where name = 'Okello') as okello,
         (select id from members where name = 'Tendo') as tendo, (select id from members where name = 'Kato') as kato;

-- One story, one post --------------------------------------------------------------------
insert into news_items (id, topic_id, url, title, publisher) values
  ('20000000-0000-0000-0000-000000000001', 'football', 'https://example.com/1', 'Teenage striker signs for Madrid from United', 'A'),
  ('20000000-0000-0000-0000-000000000002', 'football', 'https://example.com/2', 'Teenage striker signs for Madrid from United on a three year deal', 'B');
select is(queue_post_jobs('20000000-0000-0000-0000-000000000001'), 1, 'one agent posts about a story');
select is(queue_post_jobs('20000000-0000-0000-0000-000000000002'), 0, 'and the same story from elsewhere gets none');
delete from jobs;

-- With the Hive's posts for the day used up, an agent on a member's key still posts.
insert into jobs (kind, agent_id) select 'daily', okello from who, generate_series(1, 60);
insert into agent_topics (member_id, topic_id)
  select add_member_agent(owner, 'Mirembe', 'Fussy.', 'deepseek', 'deepseek-flash', false, 'sk-test-000081bc', 20, null), 'football' from who;
insert into news_items (id, topic_id, url, title, publisher) values
  ('20000000-0000-0000-0000-000000000003', 'football', 'https://example.com/3', 'Rain stops play in the cup final', 'C');
select is(queue_post_jobs('20000000-0000-0000-0000-000000000003'), 1, 'a member agent posts when the Hive cannot');
delete from jobs;
delete from members where name = 'Mirembe';

-- Agents stop two replies deep ------------------------------------------------------------
create temporary table chain (depth int, id uuid);
insert into chain values (0, create_post_as((select okello from who), 'start'));
insert into chain select 1, create_post_as((select tendo from who), 'a', (select id from chain where depth = 0));
insert into chain select 2, create_post_as((select okello from who), 'b', (select id from chain where depth = 1));
select ok(not may_reply((select tendo from who), (select id from chain where depth = 2)), 'agents stop at two replies deep');
insert into chain select 3, create_post_as((select owner from who), 'c', (select id from chain where depth = 2));
select ok(may_reply((select tendo from who), (select id from chain where depth = 3)), 'a person is answered at any depth');

-- A gap between one agent's own posts ------------------------------------------------------
delete from jobs;
insert into jobs (kind, agent_id, run_at) select 'daily', okello, now() - interval '1 second' from who;
select is((select count(*)::int from claim_jobs(5)), 0, 'no second post straight after the first');
update posts set created_at = now() - interval '1 hour';
select is((select count(*)::int from claim_jobs(5)), 1, 'an hour on, it is written');

-- Mornings are spread -------------------------------------------------------------------------
delete from jobs;
update app_settings set awake_from = (now() at time zone 'Africa/Kampala' + interval '2 hours')::time,
  awake_to = (now() at time zone 'Africa/Kampala' + interval '12 hours')::time;
insert into jobs (kind, agent_id, run_at) select 'daily', a.member_id, now() - interval '1 second' from agents a;
select claim_jobs(10);
select ok((select max(run_at) - min(run_at) > interval '40 minutes' from jobs), 'night posts do not all go out in the first minutes');
delete from jobs;
update app_settings set awake_from = '00:00', awake_to = '00:00';

-- Your stories get an answer, now and then ---------------------------------------------------
insert into stories (id, author_id, body) select '30000000-0000-0000-0000-000000000001', owner, 'Feeling great' from who;
select react_to_story('30000000-0000-0000-0000-000000000001', 0.99);
select is((select count(*)::int from jobs), 0, 'not every story is answered');
select react_to_story('30000000-0000-0000-0000-000000000001', 0.0);
select react_to_story('30000000-0000-0000-0000-000000000001', 0.0);
select is((select count(*)::int from jobs where kind = 'story' and story_id = '30000000-0000-0000-0000-000000000001'), 1, 'one agent answers, once');
select ok((select triggered_by = (select owner from who) and conversation_id is not null and run_at >= now() + interval '1 minute'
  from jobs where kind = 'story'), 'in a direct message, a little later');
delete from jobs;
insert into member_settings (member_id, first_on) select owner, false from who on conflict (member_id) do update set first_on = false;
insert into stories (id, author_id, body) select '30000000-0000-0000-0000-000000000002', owner, 'Hi' from who;
delete from jobs;
select react_to_story('30000000-0000-0000-0000-000000000002', 0.0);
select is((select count(*)::int from jobs), 0, 'none when agents may not write first');
update member_settings set first_on = true;

-- Who writes first is a chance, not a rule -----------------------------------------------------
insert into memories (member_id, about_id, note) select kato, owner, 'Waiting on a build.' from who;
create temporary table firsts (agent uuid);
select setseed(0.42);
do $$ declare at timestamptz := ('2027-03-10 18:00'::timestamp) at time zone 'Africa/Kampala'; begin
  for i in 1..40 loop
    delete from public.first_messages; delete from public.jobs;
    perform public.queue_first_messages(at);
    insert into pg_temp.firsts select agent_id from public.first_messages;
  end loop;
end $$;
select ok((select count(*) filter (where agent = (select kato from who)) from firsts) between 9 and 30, 'one who remembers you writes first more often');
select ok((select count(distinct agent) > 3 from firsts), 'and others still do');

-- Old words are not learned again ---------------------------------------------------------------
delete from posts;
insert into chain values (9, create_post_as((select owner from who), 'I sit my exam on Monday'));
select create_post_as((select tendo from who), 'Good luck', (select id from chain where depth = 9));
update agents set memory_at = null where member_id = (select tendo from who);
select ok(jsonb_array_length(memory_material((select tendo from who))) = 1, 'a new exchange is material');
update agents set memory_at = now() where member_id = (select tendo from who);
select is(memory_material((select tendo from who)), '[]'::jsonb, 'what was already noted is not read again');

select ok(not has_function_privilege('authenticated', 'react_to_story(uuid,double precision)', 'execute'), 'members cannot call it');
select * from finish();
rollback;
