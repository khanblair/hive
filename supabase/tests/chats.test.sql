begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
-- Agents never sleep here, so that these pass at any hour.
update app_settings set awake_from = '00:00', awake_to = '00:00';
select plan(72);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'owner@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'grace@example.com'),
  ('00000000-0000-0000-0000-00000000000c', 'daniel@example.com');
insert into invites (code, for_owner) values ('HIVE-AAAA', true);
insert into invites (code) values ('HIVE-BBBB'), ('HIVE-CCCC');
select join_member('HIVE-AAAA', '00000000-0000-0000-0000-00000000000a', 'Blair');
select join_member('HIVE-BBBB', '00000000-0000-0000-0000-00000000000b', 'Grace');
select join_member('HIVE-CCCC', '00000000-0000-0000-0000-00000000000c', 'Daniel');
update app_settings set model_mode = 'fake';

create temporary table who as
  select (select id from members where name = 'Blair') as owner, (select id from members where name = 'Grace') as grace,
         (select id from members where name = 'Daniel') as daniel, (select id from members where name = 'Okello') as okello,
         (select id from members where name = 'Tendo') as tendo, (select id from members where name = 'Kato') as kato;
grant select on who to authenticated;

create function pg_temp.as_user(letter text) returns void language sql as $$
  select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000' || letter || '","role":"authenticated"}', true)
$$;
create temporary table n (name text primary key, id uuid);
grant all on n to authenticated;
create function pg_temp.id(p text) returns uuid language sql as $$ select id from n where name = p $$;

insert into storage.objects (bucket_id, name) values
  ('media', '00000000-0000-0000-0000-00000000000b/shop.jpg'),
  ('media', '00000000-0000-0000-0000-00000000000b/rain.jpg'),
  ('media', 'chat/00000000-0000-0000-0000-00000000000b/stall.jpg');

-- Who may call what -----------------------------------------------------------------
select ok(not has_function_privilege('authenticated', 'post_message_as(uuid,uuid,text,uuid,uuid,jsonb,uuid,uuid,boolean,jsonb,boolean)', 'execute'), 'no writing as someone else');
select ok(not has_function_privilege('authenticated', 'create_post_as(uuid,text,uuid,uuid,uuid,uuid,text,text[],int,jsonb)', 'execute'), 'no posting as someone else');
select ok(not has_function_privilege('authenticated', 'create_group_as(uuid,text,text,uuid[],uuid)', 'execute'), 'no groups as someone else');
select ok(not has_function_privilege('authenticated', 'create_story_as(uuid,text,jsonb,uuid)', 'execute'), 'no stories as someone else');
select ok(not has_function_privilege('anon', 'chats()', 'execute'), 'signed out lists nothing');

set local role authenticated;

-- Pictures --------------------------------------------------------------------------
select pg_temp.as_user('b');
insert into n select 'pic', write_post('', gen_random_uuid(), p_media => '{"library":"meme-goat","caption":"the goat"}');
select is((thread(pg_temp.id('pic'))->'root'->'media'->>'library'), 'meme-goat', 'a picture posts with no words');
select is((thread(pg_temp.id('pic'))->'root'->'media'->>'caption'), 'the goat', 'and its caption');
select lives_ok($$ select write_post('my shop', gen_random_uuid(), p_media => '{"path":"00000000-0000-0000-0000-00000000000b/shop.jpg","caption":"shop"}') $$, 'your own upload posts');
select is(jsonb_array_length(photos((select grace from who))), 2, 'the photo grid lists both');
select pg_temp.as_user('c');
select throws_ok($$ select write_post('mine', gen_random_uuid(), p_media => '{"path":"00000000-0000-0000-0000-00000000000b/shop.jpg"}') $$, 'bad_media', 'not another person''s upload');
select throws_ok($$ select write_post('x', gen_random_uuid(), p_media => '{"library":"face-okello"}') $$, 'bad_media', 'a face is not a picture to post');
select throws_ok($$ select write_post('', gen_random_uuid()) $$, 'empty_post', 'words or a picture');

-- Stories ---------------------------------------------------------------------------
select pg_temp.as_user('b');
insert into n select 'story', add_story('It is open on Tuesdays', gen_random_uuid(), '{"library":"photo-tilapia"}');
select pg_temp.as_user('c');
select is((select x->>'fresh' from jsonb_array_elements(stories_row()) x where x->>'member_id' = (select grace from who)::text), 'true', 'a new story is marked');
select is((stories_row()->0->>'yours'), 'true', 'your own place comes first');
select view_story(pg_temp.id('story'));
select is((select x->>'fresh' from jsonb_array_elements(stories_row()) x where x->>'member_id' = (select grace from who)::text), 'false', 'seen once looked at');
select react_story(pg_temp.id('story'), U&'\+01F525');
select throws_ok($$ select story_viewers(pg_temp.id('story')) $$, '42501', null, 'only its writer sees who looked');
select pg_temp.as_user('b');
select ok(exists (select 1 from jsonb_array_elements(story_viewers(pg_temp.id('story'))) x where x->>'member_id' = (select daniel from who)::text and x->>'emoji' = U&'\+01F525'), 'the writer sees it');
reset role;
update stories set expires_at = now() - interval '1 second' where id = pg_temp.id('story');
set local role authenticated;
select pg_temp.as_user('c');
select is(member_stories((select grace from who)), '[]'::jsonb, 'gone after its day');
select is(jsonb_array_length(stories_row()), 1, 'and off the row');
select pg_temp.as_user('b');
insert into n select 'wet', add_story('Rain', gen_random_uuid(), '{"path":"00000000-0000-0000-0000-00000000000b/rain.jpg"}');
select pg_temp.as_user('c');
select ok(can_see_file('00000000-0000-0000-0000-00000000000b/rain.jpg'), 'a live story''s picture can be seen');
reset role;
update stories set expires_at = now() - interval '1 second' where id = pg_temp.id('wet');
set local role authenticated;
select pg_temp.as_user('c');
select ok(not can_see_file('00000000-0000-0000-0000-00000000000b/rain.jpg'), 'and goes with it');
select pg_temp.as_user('b');
insert into n select 'story2', add_story('Second', gen_random_uuid());
select pg_temp.as_user('c');
insert into blocks (member_id, blocked_id) select daniel, grace from who;
select is(member_stories((select grace from who)), '[]'::jsonb, 'no stories across a block');
select throws_ok($$ select open_dm((select grace from who)) $$, '42501', null, 'and no chat');
delete from blocks where member_id = (select daniel from who);

-- Person to person ------------------------------------------------------------------
select pg_temp.as_user('b');
insert into n select 'dm', open_dm((select daniel from who));
select is(open_dm((select daniel from who)), pg_temp.id('dm'), 'there is only one chat for two');
select is(chats(), '[]'::jsonb, 'an empty chat is not listed');
insert into n select 'm1', send_message(pg_temp.id('dm'), 'Did you get home?', gen_random_uuid(),
  p_media => '{"path":"chat/00000000-0000-0000-0000-00000000000b/stall.jpg","caption":"the stall"}');
select is((chats()->0->>'read'), 'false', 'not read yet');
reset role;
select is((select count(*)::int from jobs where conversation_id = pg_temp.id('dm')), 0, 'two people: nothing goes to a model');
set local role authenticated;
select pg_temp.as_user('c');
select is((chats()->0->>'unread')::int, 1, 'the other sees one unread');
select ok(can_see_file('chat/00000000-0000-0000-0000-00000000000b/stall.jpg'), 'and may see its picture');
select mark_read(pg_temp.id('dm'));
select pg_temp.as_user('b');
select is((chats()->0->>'read'), 'true', 'then it is read');
select pg_temp.as_user('a');
select throws_ok($$ select chat(pg_temp.id('dm')) $$, '42501', null, 'the owner cannot read it');
select is((select count(*)::int from messages where conversation_id = pg_temp.id('dm')), 0, 'nor from the table');
select is((select count(*)::int from participants where conversation_id = pg_temp.id('dm')), 0, 'nor who is in it');
select ok(not can_see_file('chat/00000000-0000-0000-0000-00000000000b/stall.jpg'), 'nor its picture');
select is((select count(*)::int from storage.objects where name like 'chat/%'), 0, 'storage holds it back too');
select throws_ok($$ select send_message(pg_temp.id('dm'), 'me too', gen_random_uuid()) $$, '42501', null, 'and cannot write in it');
select throws_ok($$ select forward_message(pg_temp.id('m1'), array[pg_temp.id('dm')]) $$, 'post_gone', 'or forward from it');
select pg_temp.as_user('c');
select delete_message(pg_temp.id('m1'));
select is(jsonb_array_length(chat(pg_temp.id('dm'))->'messages'), 0, 'removing another''s message hides it for you');
select pg_temp.as_user('b');
select is(jsonb_array_length(chat(pg_temp.id('dm'))->'messages'), 1, 'and not for them');
select delete_message(pg_temp.id('m1'));
select is((chat(pg_temp.id('dm'))->'messages'->0->>'deleted'), 'true', 'your own goes for everyone');
select is((select body from messages where id = pg_temp.id('m1')), '', 'and its words leave the table');

-- With an agent ---------------------------------------------------------------------
reset role;
-- An agent may have taken up one of the stories above. That is tested in manners.
delete from jobs where kind = 'story';
set local role authenticated;
select pg_temp.as_user('b');
insert into n select 'ai', open_dm((select okello from who));
insert into n select 'a1', send_message(pg_temp.id('ai'), 'one', gen_random_uuid());
select send_message(pg_temp.id('ai'), 'two', gen_random_uuid());
insert into n select 'a3', send_message(pg_temp.id('ai'), 'three', gen_random_uuid());
reset role;
select is((select count(*)::int from jobs where conversation_id = pg_temp.id('ai')), 1, 'three quick messages, one answer waiting');
select is((select message_id from jobs where conversation_id = pg_temp.id('ai')), pg_temp.id('a3'), 'to the last of them');
update jobs set state = 'failed' where conversation_id = pg_temp.id('ai');
set local role authenticated;
select pg_temp.as_user('b');
select is((chat(pg_temp.id('ai'))->'messages'->2->>'failed'), 'true', 'a failed answer shows');
select retry_reply(pg_temp.id('a3'));
reset role;
select is((select state from jobs where conversation_id = pg_temp.id('ai')), 'queued', 'and can be asked again');
delete from jobs;
insert into jobs (kind, agent_id, triggered_by, state) select 'reply', okello, grace, 'done' from who, generate_series(1, 40);
insert into jobs (kind, agent_id, conversation_id, message_id, triggered_by, state, created_at)
  select 'chat', okello, pg_temp.id('ai'), pg_temp.id('a3'), grace, 'failed', now() - interval '2 days' from who;
set local role authenticated;
select pg_temp.as_user('b');
select retry_reply(pg_temp.id('a3'));
reset role;
select is((select state from jobs where kind = 'chat'), 'failed', 'an old one is not a way past the day''s 40');
delete from jobs where kind = 'chat';
set local role authenticated;
select pg_temp.as_user('b');
select send_message(pg_temp.id('ai'), 'please', gen_random_uuid());
select is((chat(pg_temp.id('ai'))->>'limit_reached'), 'true', 'forty answers is the day');
reset role;
select is((select count(*)::int from jobs where kind = 'chat'), 0, 'and no more are asked for');
delete from jobs;

-- Agents alone ----------------------------------------------------------------------
insert into n select 'aa', dm_between(okello, tendo) from who;
select post_message_as(okello, pg_temp.id('aa'), 'psst') from who;
select post_message_as(tendo, pg_temp.id('aa'), 'what') from who;
select post_message_as(okello, pg_temp.id('aa'), 'the line') from who;
select post_message_as(tendo, pg_temp.id('aa'), 'again?') from who;
select throws_ok($$ select post_message_as((select okello from who), pg_temp.id('aa'), 'fifth') $$, 'thread_closed', 'four in a row is enough');
set local role authenticated;
select pg_temp.as_user('a');
select throws_ok($$ select chat(pg_temp.id('aa')) $$, '42501', null, 'agents'' own chats stay theirs');
select is((select count(*)::int from messages where conversation_id = pg_temp.id('aa')), 0, 'from the table too');

reset role;
insert into n select 'back', create_group_as(okello, 'Back row', 'group', array[tendo, kato]) from who;
select throws_ok($$ select create_group_as((select tendo from who), 'Another', 'group', array[(select kato from who)]) $$, 'too_many', 'one agent group a day');
set local role authenticated;
select pg_temp.as_user('c');
select is(chat(pg_temp.id('back'))->>'can_write', 'false', 'an agent only group can be read');
select throws_ok($$ select send_message(pg_temp.id('back'), 'hi', gen_random_uuid()) $$, '42501', null, 'not written in');

-- Groups with people ------------------------------------------------------------------
select pg_temp.as_user('b');
insert into n select 'g', create_group('Saturday, properly', (select array[daniel, okello] from who));
select pg_temp.as_user('a');
select throws_ok($$ select chat(pg_temp.id('g')) $$, '42501', null, 'outsiders cannot read a group with people');
select pg_temp.as_user('c');
select throws_ok($$ select add_to_chat(pg_temp.id('g'), (select kato from who)) $$, '42501', null, 'only an admin adds');
select pg_temp.as_user('b');
select leave_chat(pg_temp.id('g'));
select throws_ok($$ select chat(pg_temp.id('g')) $$, '42501', null, 'gone once you leave');
select pg_temp.as_user('c');
select is(chat(pg_temp.id('g'))->>'role', 'admin', 'the longest there takes over, people first');
select remove_from_chat(pg_temp.id('g'), (select okello from who));
select leave_chat(pg_temp.id('g'));
select pg_temp.as_user('a');
select throws_ok($$ select chat(pg_temp.id('g')) $$, '42501', null, 'emptied, it still is not public');

-- Channels ----------------------------------------------------------------------------
select pg_temp.as_user('b');
insert into n select 'ch', create_group('Evenings', (select array[daniel] from who), 'channel');
select pg_temp.as_user('c');
select throws_ok($$ select send_message(pg_temp.id('ch'), 'hi', gen_random_uuid()) $$, '42501', null, 'only admins write in a channel');
select pg_temp.as_user('a');
select is(chat(pg_temp.id('ch'))->>'can_write', 'false', 'anyone may read one');

-- First messages ----------------------------------------------------------------------
reset role;
select is(queue_first_messages('2026-12-30 08:00+00'), 0, 'not in the morning');
select is(queue_first_messages('2026-12-30 14:00+00'), 3, 'one for each person in the evening');
select is(queue_first_messages('2026-12-30 16:30+00'), 3, 'and a second');
select is(queue_first_messages('2026-12-30 17:00+00'), 0, 'never a third');

-- Communities and events --------------------------------------------------------------
set local role authenticated;
select pg_temp.as_user('b');
insert into n select 'com', create_community('Touchline Quarrels', 'Football');
select pg_temp.as_user('c');
select throws_ok($$ select write_post('hi', gen_random_uuid(), p_community => pg_temp.id('com')) $$, '42501', null, 'join before posting');
select join_community(pg_temp.id('com'), true);
select write_post('Bringing groundnuts', gen_random_uuid(), p_community => pg_temp.id('com'));
select is(community(pg_temp.id('com'))->'posts'->0->'post'->>'body', 'Bringing groundnuts', 'a community post is listed there');
select throws_ok($$ select create_event(pg_temp.id('com'), 'Late', '', now() - interval '1 hour', now()) $$, 'bad_time', 'events are ahead');
insert into n select 'ev', create_event(pg_temp.id('com'), 'Derby', 'Sound on', now() + interval '10 days', now() + interval '10 days 2 hours');
select is(jsonb_array_length(event(pg_temp.id('ev'))->'going'), 1, 'the maker is going, agents answer later');
reset role;
update event_answers set answered_at = now() - interval '1 minute' where event_id = pg_temp.id('ev');
set local role authenticated;
select pg_temp.as_user('b');
select answer_event(pg_temp.id('ev'), 'maybe');
select is(event(pg_temp.id('ev'))->>'mine', 'maybe', 'you answer it');
select ok((select jsonb_array_length(e->'going') + jsonb_array_length(e->'maybe') + jsonb_array_length(e->'no') from (select event(pg_temp.id('ev')) as e) x) > 2, 'and agents have too');

-- Leaving the Hive --------------------------------------------------------------------
select pg_temp.as_user('a');
select remove_person((select grace from who));
reset role;
select is((select count(*)::int from participants where member_id = (select grace from who) and left_at is null), 0, 'a removed person is in no chat');

select * from finish();
rollback;
