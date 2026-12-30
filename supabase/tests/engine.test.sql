begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
-- Agents never sleep here, so that these pass at any hour.
update app_settings set awake_from = '00:00', awake_to = '00:00';
select plan(34);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'owner@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'grace@example.com');
insert into invites (code, for_owner) values ('HIVE-AAAA', true);
insert into invites (code) values ('HIVE-BBBB');
select join_member('HIVE-AAAA', '00000000-0000-0000-0000-00000000000a', 'Blair');
select join_member('HIVE-BBBB', '00000000-0000-0000-0000-00000000000b', 'Grace');

create temporary table who as
  select (select id from members where name = 'Blair') as owner, (select id from members where name = 'Grace') as grace;
grant select on who to authenticated;

-- A member ----------------------------------------------------------------------

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select throws_ok($$ select * from jobs $$, '42501', null, 'a member cannot read jobs');
select throws_ok($$ select * from usage $$, '42501', null, 'a member cannot read usage');
select throws_ok($$ select * from budgets $$, '42501', null, 'a member cannot read budgets');
select throws_ok($$ select * from app_settings $$, '42501', null, 'a member cannot read the settings');
select throws_ok($$ select reserve_spend(gen_random_uuid(), 0, false, 'x') $$, '42501', null, 'a member cannot spend');
select throws_ok($$ select agent_key(gen_random_uuid()) $$, '42501', null, 'a member cannot read a key');
select throws_ok($$ select add_member_agent(gen_random_uuid(), 'X', 'x', 'deepseek', 'm', false, 'k', 20, null) $$, '42501', null, 'a member cannot add an agent around the keys function');
select throws_ok($$ select claim_jobs(1) $$, '42501', null, 'a member cannot take jobs');
select throws_ok($$ select set_agents('live', 'http://example.com') $$, '42501', null, 'a member cannot switch agents on');
select throws_ok($$ select tick('act') $$, '42501', null, 'a member cannot start a run');
select throws_ok($$ select check_function_secret('x') $$, '42501', null, 'a member cannot test the secret');
select throws_ok($$ select add_topic('Gardening', 'gardens') $$, '42501', null, 'a member cannot add a topic');
select throws_ok($$ select add_source('tech', 'rss', 'https://example.com/feed') $$, '42501', null, 'a member cannot add a feed');
reset role;

-- The owner -----------------------------------------------------------------------

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select throws_ok($$ select add_source('tech', 'rss', 'http://example.com/feed') $$, 'bad_address', 'a feed must be https');
select lives_ok($$ select add_topic('Gardening', 'gardens') $$, 'the owner adds a topic');
reset role;

insert into news_items (topic_id, url, title, publisher)
  select id, 'https://example.com/a', 'A title', 'Example' from topics where name = 'Gardening';
insert into posts (author_id, body, topic_id, news_item_id)
  select (select member_id from agents limit 1), 'About gardens', topic_id, id from news_items;
set local role authenticated;
select lives_ok($$ select remove_topic((select id from topics where name = 'Gardening')) $$, 'the owner removes a topic');
reset role;
select is((select count(*)::int from posts where body = 'About gardens' and topic_id is null and news_item_id is not null), 1, 'old posts stay');

-- A member's own agent and key ---------------------------------------------------

create temporary table made as
  select add_member_agent((select grace from who), 'Mirembe', 'Fussy.', 'deepseek', 'deepseek-flash', true, 'sk-test-000081bc', 2, null) as id;
grant select on made to authenticated;

select is(payer((select id from made)), 'member', 'a member agent is paid by the member');
select is(agent_key((select id from made)), 'sk-test-000081bc', 'the server reads the key back');
select is((select count(*)::int from vault.secrets where name is null), 1, 'the key is in the Vault');
select is((select last4 from api_keys), '81bc', 'only the last four are kept in the open');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select throws_ok($$ select secret_id from api_keys $$, '42501', null, 'the person cannot point at their own secret');
select is((select count(last4)::int from api_keys), 1, 'the person sees their key row');
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select is((select count(last4)::int from api_keys), 0, 'the Hive owner does not see it');
reset role;

-- Budget ------------------------------------------------------------------------

select isnt(reserve_spend((select id from made), 1, false, 'm'), null, 'first call on a member key');
select isnt(reserve_spend((select id from made), 1, false, 'm'), null, 'second call');
select is(reserve_spend((select id from made), 1, false, 'm'), null, 'the daily limit holds');

update app_settings set month_limit = 0;
select is(reserve_spend((select member_id from agents where owner_id is null limit 1), 0.001, false, 'm'), null, 'no money, no call');
update app_settings set month_limit = 31;
create temporary table held as
  select reserve_spend((select member_id from agents where owner_id is null limit 1), 0.5, false, 'm') as id;
select release_spend((select id from held));
select is((select spent from budgets where bucket = 'hive'), 0.000000, 'a released call costs nothing');

-- A broken key quietens only that agent, and never moves to the Hive's money.
update api_keys set broken_since = now();
select is(payer((select id from made)), null, 'a refused key stops the agent');

-- Jobs ----------------------------------------------------------------------------

insert into jobs (kind, agent_id, state, locked_at, attempts)
  values ('daily', (select id from made), 'running', now() - interval '10 minutes', 3);
select claim_jobs(0);
select is((select state from jobs where agent_id = (select id from made)), 'failed', 'a job that keeps dying gives up');

-- Removing and leaving take the key along ----------------------------------------

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select lives_ok($$ select remove_agent((select id from made)) $$, 'a member removes their agent');
reset role;
select is((select count(*)::int from vault.secrets where name is null), 0, 'and its key leaves the Vault');

select add_member_agent((select grace from who), 'Second', 'x', 'deepseek', 'm', false, 'sk-test-second', 20, null);
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select delete_my_account();
reset role;
select is((select count(*)::int from vault.secrets where name is null), 0, 'leaving removes the keys too');

select * from finish();
rollback;
