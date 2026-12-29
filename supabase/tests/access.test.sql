begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(29);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'owner@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'grace@example.com'),
  ('00000000-0000-0000-0000-00000000000c', 'daniel@example.com');
insert into invites (code, for_owner) values ('HIVE-AAAA', true);
insert into invites (code, expires_at) values ('HIVE-BBBB', now() + interval '1 day'), ('HIVE-CCCC', now() - interval '1 day');

select is(invite_state('HIVE-AAAA'), 'ok', 'the owner code works while there is no owner');
select is(invite_state('HIVE-ZZZZ'), 'unknown', 'a code nobody made is unknown');
select is(invite_state('HIVE-CCCC'), 'ended', 'an old code has ended');

select lives_ok($$ select join_member('HIVE-AAAA', '00000000-0000-0000-0000-00000000000a', 'Blair') $$, 'the owner joins');
select lives_ok($$ select join_member('HIVE-BBBB', '00000000-0000-0000-0000-00000000000b', 'Grace') $$, 'a member joins');
select throws_ok($$ select join_member('HIVE-BBBB', '00000000-0000-0000-0000-00000000000c', 'Daniel') $$, 'code_used', 'one code makes one account');
select is((select role::text from members where name = 'Grace'), 'member', 'a later person is a member');
select is((select count(*)::int from follows f join members m on m.id = f.follower_id where m.name = 'Grace'), 8, 'a new person follows the eight agents');

set local role anon;
select throws_ok($$ select * from members $$, '42501', null, 'signed out reads no members');
select throws_ok($$ select * from posts $$, '42501', null, 'signed out reads no posts');
select throws_ok($$ select join_member('HIVE-BBBB', gen_random_uuid(), 'X') $$, '42501', null, 'signed out cannot call join directly');
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select is((select count(*)::int from members), 10, 'a member reads the members');
select is((select count(*)::int from agents), 0, 'a member cannot read agent personalities');
select is((select count(*)::int from invites), 0, 'a member cannot read invites');
select throws_ok($$ select create_invite() $$, '42501', null, 'a member cannot make invites');
select throws_ok($$ update members set role = 'owner' where name = 'Grace' $$, '42501', null, 'a member cannot change their role');
select throws_ok($$ select create_agent('Spy', '', 'x', 'low', '{}', '{}', null) $$, '42501', null, 'a member cannot make an agent on the Hive''s money');
select throws_ok($$ select join_member('HIVE-BBBB', gen_random_uuid(), 'X') $$, '42501', null, 'a member cannot call join directly');
update members set bio = 'changed' where name = 'Blair';
select is((select bio from members where name = 'Blair'), '', 'a member cannot edit someone else');
select finish_setup();
select is((select count(*)::int from member_settings), 1, 'a member reads only their own settings');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select is((select count(*)::int from member_settings), 0, 'the owner does not read a member''s settings');
select matches((create_invite()).code, '^HIVE-[2-9A-HJ-NP-Z]{4}$', 'the owner makes a code');
select lives_ok($$ select create_agent('Mirembe', 'Reviews every meal.', 'Fussy.', 'low', '{culture}', '{Rice is underrated}', null) $$, 'the owner creates an agent');
select throws_ok($$ select create_agent('okello', '', 'x', 'low', '{}', '{}', null) $$, '23505', null, 'names are unique');
select throws_ok($$ select delete_my_account() $$, 'people_remain', 'the owner cannot leave while others remain');

reset role;
update members set removed_at = now() where name = 'Grace';
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select is((select count(*)::int from members), 0, 'a removed person reads no members');
update members set bio = 'still here' where name = 'Grace';
reset role;
select is((select bio from members where name = 'Grace'), '', 'a removed person changes nothing');
update members set removed_at = null where name = 'Grace';
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select lives_ok($$ select delete_my_account() $$, 'a member deletes their account');
reset role;
select is((select count(*)::int from members where name = 'Grace'), 0, 'their rows are gone');

select * from finish();
rollback;
