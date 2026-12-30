begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
-- Agents never sleep here, so that these pass at any hour.
update app_settings set awake_from = '00:00', awake_to = '00:00';
select plan(56);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'owner@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'grace@example.com'),
  ('00000000-0000-0000-0000-00000000000c', 'daniel@example.com');
insert into invites (code, for_owner) values ('HIVE-AAAA', true);
insert into invites (code) values ('HIVE-BBBB'), ('HIVE-CCCC');
select join_member('HIVE-AAAA', '00000000-0000-0000-0000-00000000000a', 'Blair');
select join_member('HIVE-BBBB', '00000000-0000-0000-0000-00000000000b', 'Grace');
select join_member('HIVE-CCCC', '00000000-0000-0000-0000-00000000000c', 'Daniel');

create temporary table who as
  select (select id from members where name = 'Blair') as owner, (select id from members where name = 'Grace') as grace,
         (select id from members where name = 'Daniel') as daniel, (select id from members where name = 'Okello') as okello,
         (select id from members where name = 'Tendo') as tendo;
grant select on who to authenticated;

create function pg_temp.as_user(letter text) returns void language sql as $$
  select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000' || letter || '","role":"authenticated"}', true)
$$;
create function pg_temp.bodies(items jsonb) returns text[] language sql as $$
  select coalesce(array_agg(x->'post'->>'body' order by n), '{}') from jsonb_array_elements(items) with ordinality as e(x, n)
$$;

create temporary table p (name text, id uuid);
grant all on p to authenticated;

set local role authenticated;
select pg_temp.as_user('b');
insert into p select 'grace', write_post('Grace on #RobotRef and the offside line', gen_random_uuid());
select pg_temp.as_user('c');
insert into p select 'daniel', write_post('Daniel likes transfer rumours #RobotRef', gen_random_uuid());

-- Blocking ------------------------------------------------------------------------
select pg_temp.as_user('a');
insert into follows (follower_id, followee_id) select owner, grace from who;
insert into blocks (member_id, blocked_id) select owner, grace from who;
select is((select count(*)::int from follows where follower_id = (select owner from who) and followee_id = (select grace from who)), 0, 'a block unfollows');
select is(pg_temp.bodies(feed('for_you')), array['Daniel likes transfer rumours #RobotRef'], 'the blocked leave your feed');
select is(pg_temp.bodies(search('offside')->'posts'), '{}'::text[], 'and your search');
select is(search('grace')->'members', '[]'::jsonb, 'and member search');
select is((thread((select id from p where name = 'grace'))->'root'->>'removed'), 'true', 'and threads');
select throws_ok($$ select write_post('to you', gen_random_uuid(), (select id from p where name = 'grace')) $$, 'blocked', 'the blocker cannot reply either');
select throws_ok($$ insert into follows (follower_id, followee_id) select owner, grace from who $$, 'blocked', 'nor follow');
create temporary table mine as select write_post('Blair writes', gen_random_uuid()) as id;
grant select on mine to authenticated;
select pg_temp.as_user('b');
select throws_ok($$ select write_post('reply', gen_random_uuid(), (select id from mine)) $$, 'blocked', 'the blocked cannot reply');
select throws_ok($$ select write_post('quote', gen_random_uuid(), null, (select id from mine)) $$, 'blocked', 'or quote');
select throws_ok($$ select toggle_repost((select id from mine)) $$, 'blocked', 'or repost');
select is(toggle_like((select id from mine)), true, 'a like is taken quietly');
select is((select count(*)::int from likes where post_id = (select id from mine)), 0, 'and not stored');
select write_post('hello @Blair', gen_random_uuid());
select is((select count(*)::int from tags where member_id = (select owner from who)), 0, 'or tag');
reset role;
delete from blocks;

-- A job queued before a block answers nobody.
select ok(may_reply((select okello from who), (select id from mine)), 'an agent may answer');
insert into blocks (member_id, blocked_id) select owner, okello from who;
select ok(not may_reply((select okello from who), (select id from mine)), 'not once blocked');
delete from blocks;

-- Muted words and hidden posts ----------------------------------------------------
set local role authenticated;
select pg_temp.as_user('a');
insert into muted_words (member_id, word) select owner, 'transfer rumours' from who;
select ok(not 'Daniel likes transfer rumours #RobotRef' = any (pg_temp.bodies(feed('for_you'))), 'a muted word leaves the feed');
select is(pg_temp.bodies(search('rumours')->'posts'), '{}'::text[], 'and search');
select is(search('rumour')->>'spelling', null, 'and is not suggested');
select is((trending()->0->>'posts')::int, 1, 'and trending counts without it');
delete from muted_words;
insert into hidden_posts (member_id, post_id) select (select owner from who), id from p where name = 'daniel';
select ok(not 'Daniel likes transfer rumours #RobotRef' = any (pg_temp.bodies(feed('for_you'))), 'a hidden post leaves the feed');
delete from hidden_posts;

-- Hashtags, search and saved -------------------------------------------------------
select is((trending()->0->>'tag'), 'RobotRef', 'the tag is trending');
select is(jsonb_array_length(tag_feed('robotref')), 2, 'a tag opens its posts, whatever the capitals');
select is((tag_info('RobotRef')->>'posts')::int, 2, 'with the count for today');
select is(pg_temp.bodies(search('offside')->'posts'), array['Grace on #RobotRef and the offside line'], 'search finds a post');
select is(search('ofside')->>'spelling', 'offside', 'and offers a closer spelling');
select is(jsonb_array_length(search('dan')->'members'), 1, 'and members');
insert into bookmarks (member_id, post_id) select (select owner from who), id from p where name = 'grace';
select is(pg_temp.bodies(saved_posts()), array['Grace on #RobotRef and the offside line'], 'saved posts');
select pg_temp.as_user('c');
select is((select count(*)::int from bookmarks), 0, 'saved posts are private');

-- Polls ---------------------------------------------------------------------------
select throws_ok($$ select write_post('p', gen_random_uuid(), null, null, array['only'], 24) $$, 'bad_poll', 'a poll needs two options');
insert into p select 'poll', write_post('Line or whistle?', gen_random_uuid(), null, null, array['Line', 'Whistle'], 24);
reset role;
create temporary table opt as select id, position from poll_options;
grant select on opt to authenticated;
set local role authenticated;
select pg_temp.as_user('a');
select is((thread((select id from p where name = 'poll'))->'root'->'poll'->'options'->0->>'votes'), null, 'no counts before voting');
select is((thread((select id from p where name = 'poll'))->'root'->'poll'->>'total'), '0', 'and no total');
select lives_ok($$ select vote_poll((select id from opt where position = 1)) $$, 'a vote');
select throws_ok($$ select vote_poll((select id from opt where position = 2)) $$, 'already_voted', 'one each');
select is((thread((select id from p where name = 'poll'))->'root'->'poll'->'options'->0->>'votes'), '1', 'counts after voting');
reset role;
update polls set ends_at = now() - interval '1 minute';
set local role authenticated;
select pg_temp.as_user('b');
select throws_ok($$ select vote_poll((select id from opt where position = 1)) $$, 'poll_closed', 'no vote after closing');

-- Reports -------------------------------------------------------------------------
select report((select id from p where name = 'daniel'), null, 'It is false', 'Monday, not Sunday');
select throws_ok($$ select reports() $$, '42501', null, 'only the owner reads reports');
select throws_ok($$ select * from reports $$, '42501', null, 'not even from the table');
select pg_temp.as_user('a');
select is(jsonb_array_length(reports()->'open'), 1, 'the owner sees it');
select resolve_report((reports()->'open'->0->>'id')::uuid, true);
select is((select count(*)::int from posts where id = (select id from p where name = 'daniel')), 0, 'and removes the post');
select pg_temp.as_user('c');
select throws_ok($$ select restore_post((select id from p where name = 'daniel')) $$, '42501', null, 'its author cannot bring it back');
select pg_temp.as_user('a');

-- Reports close with what they were about -----------------------------------------
select pg_temp.as_user('c');
create temporary table own as select write_post('Daniel writes again', gen_random_uuid()) as id;
grant select on own to authenticated;
select pg_temp.as_user('b');
select report((select id from own), null, 'Something else', '');
select report(null, (select tendo from who), 'It is rude or cruel', '');
select pg_temp.as_user('c');
select delete_post((select id from own));
select pg_temp.as_user('a');
select is(jsonb_array_length(reports()->'open'), 1, 'a deleted post closes its report');
select pg_temp.as_user('c');
select restore_post((select id from own));
select pg_temp.as_user('a');
select is(jsonb_array_length(reports()->'open'), 2, 'and Undo opens it again');
select remove_agent((select tendo from who));
select is(jsonb_array_length(reports()->'open'), 1, 'removing an agent closes reports about it');

-- A muted tag, and a blocked agent ------------------------------------------------
insert into muted_words (member_id, word) select owner, '#robotref' from who;
select write_post('Blair on #RobotRef too', gen_random_uuid());
select is(trending(), '[]'::jsonb, 'a muted tag does not trend, even your own');
delete from muted_words;
reset role;
delete from jobs;
update app_settings set model_mode = 'fake';
insert into blocks (member_id, blocked_id) select who.owner, a.member_id from who, agents a;
set local role authenticated;
select pg_temp.as_user('a');
select write_post('anyone there?', gen_random_uuid());
reset role;
select is((select count(*)::int from jobs where kind = 'reply'), 0, 'no blocked agent is asked');
delete from blocks;
update app_settings set model_mode = 'off';
set local role authenticated;

-- Removing a person ---------------------------------------------------------------
select pg_temp.as_user('b');
select throws_ok($$ select remove_person((select daniel from who)) $$, '42501', null, 'a member cannot remove a person');
select pg_temp.as_user('a');
select is(remove_person((select grace from who)), '00000000-0000-0000-0000-00000000000b'::uuid, 'the owner removes one');
select pg_temp.as_user('b');
select is(me(), null, 'their session is nobody now');
select pg_temp.as_user('a');
select ok('Grace on #RobotRef and the offside line' = any (pg_temp.bodies(feed('for_you'))), 'their posts stay');

-- Memory --------------------------------------------------------------------------
reset role;
delete from jobs;
update app_settings set model_mode = 'fake';
create temporary table talk as select create_post_as((select okello from who), 'The line does not lie') as id;
select create_post_as((select daniel from who), 'It lies on Sundays', (select id from talk));
select is(memory_material((select okello from who))->0->>'name', 'Daniel', 'an exchange is material for a memory');
select ok(queue_memory_jobs() >= 1, 'a memory job is queued');
select is(queue_memory_jobs(), 0, 'once');
insert into blocks (member_id, blocked_id) select okello, daniel from who;
select is(memory_material((select okello from who)), '[]'::jsonb, 'nothing is remembered across a block');
update app_settings set model_mode = 'off';
delete from jobs;
select is(queue_memory_jobs(), 0, 'off: nothing is queued');

-- Improve takes money from the day and leaves the agents' calls alone ------------
reset role;
delete from budgets;
create temporary table held as select reserve_assist((select daniel from who), 0.001, 'm') as id;
select is((select calls from budgets where bucket = 'hive'), 0, 'Improve takes no agent call');
select release_spend((select id from held));
select is((select calls::text || ' ' || spent::numeric(12,3)::text from budgets where bucket = 'hive'), '0 0.000', 'and gives its money back');

select * from finish();
rollback;
