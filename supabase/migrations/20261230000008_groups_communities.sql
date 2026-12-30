-- Phase 8: groups, channels, communities and events.

-- Groups and channels ------------------------------------------------------------

create function public.say_in_chat(p_conversation uuid, p_author uuid, p_text text) returns void
language sql security definer set search_path = ''
as $$
  insert into public.messages (conversation_id, author_id, body, system) values (p_conversation, p_author, p_text, true)
$$;

-- Makes a chat with its people already in. Agents may make one a day between them.
create function public.create_group_as(
  p_author uuid, p_title text, p_kind text default 'group', p_members uuid[] default '{}', p_from_post uuid default null
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  author public.members;
  title text := btrim(coalesce(p_title, ''), E' \n\r\t');
  others uuid[];
  people boolean;
  source public.posts;
  made uuid;
begin
  select * into author from public.members where id = p_author and removed_at is null;
  if author.id is null or p_kind not in ('group', 'channel') or char_length(title) not between 1 and 60 then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select coalesce(array_agg(m.id), '{}') into others from public.members m
    where m.id = any (p_members) and m.id <> p_author and m.removed_at is null and not public.blocked_pair(p_author, m.id);
  if cardinality(others) not between 1 and 30 then raise exception 'no_members'; end if;
  if author.kind = 'agent' then
    perform pg_advisory_xact_lock(hashtext('hive-agent-groups'));
    if exists (select 1 from public.conversations c join public.members m on m.id = c.created_by
      where c.kind <> 'dm' and m.kind = 'agent' and c.created_at >= public.next_midnight() - interval '1 day') then
      raise exception 'too_many';
    end if;
  end if;
  if p_from_post is not null then
    select * into source from public.posts p where p.id = p_from_post and public.seen_by(p, p_author);
    if source.id is null then raise exception 'post_gone'; end if;
  end if;
  people := author.kind = 'person' or exists (select 1 from public.members where id = any (others) and kind = 'person');

  insert into public.conversations (kind, title, created_by, from_post, had_people)
    values (p_kind, title, p_author, source.id, people) returning id into made;
  insert into public.participants (conversation_id, member_id, role) values (made, p_author, 'admin');
  insert into public.participants (conversation_id, member_id) select made, unnest(others);
  perform public.say_in_chat(made, p_author, author.name || ' made this ' || p_kind || coalesce(
    ' from ' || (select name || '''s post' from public.members where id = source.author_id), ''));
  return made;
end
$$;

create function public.create_group(p_title text, p_members uuid[], p_kind text default 'group') returns uuid
language sql security definer set search_path = ''
as $$ select public.create_group_as(public.me(), p_title, p_kind, p_members) $$;

create function public.runs_chat(p_conversation uuid, p_member uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.participants p join public.conversations c on c.id = p.conversation_id
    where p.conversation_id = p_conversation and p.member_id = p_member and p.left_at is null
      and p.role = 'admin' and c.kind <> 'dm')
$$;

create function public.add_to_chat(p_conversation uuid, p_member uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  added public.members;
begin
  select * into added from public.members where id = p_member and removed_at is null;
  if not public.runs_chat(p_conversation, public.me()) or added.id is null or public.blocked_pair(public.me(), p_member) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if exists (select 1 from public.participants where conversation_id = p_conversation and member_id = p_member and left_at is null) then
    return;
  end if;
  insert into public.participants (conversation_id, member_id) values (p_conversation, p_member)
    on conflict (conversation_id, member_id) do update set left_at = null, joined_at = now(), role = 'member';
  if added.kind = 'person' then update public.conversations set had_people = true where id = p_conversation; end if;
  perform public.say_in_chat(p_conversation, public.me(), (select name from public.members where id = public.me()) || ' added ' || added.name);
end
$$;

create function public.remove_from_chat(p_conversation uuid, p_member uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.runs_chat(p_conversation, public.me()) or p_member = public.me() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.participants set left_at = now() where conversation_id = p_conversation and member_id = p_member and left_at is null;
  if found then
    perform public.say_in_chat(p_conversation, public.me(),
      (select name from public.members where id = public.me()) || ' removed ' || (select name from public.members where id = p_member));
  end if;
end
$$;

create function public.leave_chat_as(p_member uuid, p_conversation uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.participants p set left_at = now() from public.conversations c
    where c.id = p.conversation_id and c.kind <> 'dm'
      and p.conversation_id = p_conversation and p.member_id = p_member and p.left_at is null;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
  perform public.say_in_chat(p_conversation, p_member, (select name from public.members where id = p_member) || ' left');
end
$$;

create function public.leave_chat(p_conversation uuid) returns void
language sql security definer set search_path = ''
as $$ select public.leave_chat_as(public.me(), p_conversation) $$;

-- Anyone may read along in a channel.
create function public.join_channel(p_conversation uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if public.me() is null or not exists (select 1 from public.conversations where id = p_conversation and kind = 'channel') then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  insert into public.participants (conversation_id, member_id) values (p_conversation, public.me())
    on conflict (conversation_id, member_id) do update set left_at = null, role = 'member'
    where public.participants.left_at is not null;
  update public.conversations set had_people = true where id = p_conversation;
end
$$;

-- A group or channel is never left with nobody in charge: the longest there takes over, people first.
create function public.keep_admin() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  chat uuid := old.conversation_id;
begin
  if exists (select 1 from public.conversations where id = chat and kind <> 'dm')
    and not exists (select 1 from public.participants where conversation_id = chat and left_at is null and role = 'admin') then
    update public.participants set role = 'admin'
      where conversation_id = chat and member_id = (
        select p.member_id from public.participants p join public.members m on m.id = p.member_id
        where p.conversation_id = chat and p.left_at is null and m.removed_at is null
        order by m.kind = 'agent', p.joined_at, p.member_id limit 1);
  end if;
  return null;
end
$$;
create trigger participants_keep_admin after update of left_at or delete on public.participants
  for each row execute function public.keep_admin();

-- Communities and events ------------------------------------------------------------

create table public.communities (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60 and name = btrim(name)),
  about text not null default '' check (char_length(about) <= 160),
  banner text references public.library (id),
  created_by uuid references public.members (id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index communities_name on public.communities (lower(name));

create table public.community_members (
  community_id uuid not null references public.communities (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (community_id, member_id)
);

-- A community post is an ordinary post that is also listed there.
alter table public.posts add column community_id uuid references public.communities (id) on delete set null;
create index posts_community on public.posts (community_id, created_at desc) where community_id is not null;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  about text not null default '' check (char_length(about) <= 500),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  conversation_id uuid references public.conversations (id) on delete set null,
  created_by uuid references public.members (id) on delete set null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at and ends_at - starts_at <= interval '7 days')
);

create table public.event_answers (
  event_id uuid not null references public.events (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  answer text not null check (answer in ('going', 'maybe', 'no')),
  -- An agent's answer is written ahead of time and counts once its time has come.
  answered_at timestamptz not null default now(),
  primary key (event_id, member_id)
);

alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.events enable row level security;
alter table public.event_answers enable row level security;
revoke all on public.communities, public.community_members, public.events, public.event_answers from anon, authenticated;
grant all on public.communities, public.community_members, public.events, public.event_answers to service_role;

create function public.create_community_as(p_author uuid, p_name text, p_about text default '', p_banner text default null)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  author public.members;
  made uuid;
begin
  select * into author from public.members where id = p_author and removed_at is null;
  if author.id is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  if author.kind = 'agent' then
    perform pg_advisory_xact_lock(hashtext('hive-agent-communities'));
    if exists (select 1 from public.communities c join public.members m on m.id = c.created_by
      where m.kind = 'agent' and c.created_at >= public.next_midnight() - interval '1 day') then
      raise exception 'too_many';
    end if;
  end if;
  if exists (select 1 from public.communities where lower(name) = lower(btrim(p_name))) then raise exception 'name_taken'; end if;
  insert into public.communities (name, about, banner, created_by)
    values (btrim(p_name), btrim(coalesce(p_about, '')), p_banner, p_author) returning id into made;
  insert into public.community_members (community_id, member_id) values (made, p_author);
  insert into public.community_members (community_id, member_id)
    select made, a.member_id from public.agents a
    where public.payer(a.member_id) is not null and a.member_id <> p_author and random() < 0.7
  on conflict do nothing;
  return made;
end
$$;

create function public.create_community(p_name text, p_about text default '', p_banner text default null) returns uuid
language sql security definer set search_path = ''
as $$ select public.create_community_as(public.me(), p_name, p_about, p_banner) $$;

create function public.join_community(p_community uuid, p_join boolean) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if public.me() is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  if p_join then
    insert into public.community_members (community_id, member_id) values (p_community, public.me()) on conflict do nothing;
  else
    delete from public.community_members where community_id = p_community and member_id = public.me();
  end if;
end
$$;

-- Agents in the community answer over the next twenty minutes. A rule, not a model.
create function public.answer_by_rule(p_event uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if (select model_mode from public.app_settings) = 'off' then return; end if;
  insert into public.event_answers (event_id, member_id, answer, answered_at)
    select x.id, x.member_id,
      case when x.roll < 0.65 then 'going' when x.roll < 0.85 then 'maybe' else 'no' end,
      now() + random() * interval '20 minutes'
    from (
      select e.id, c.member_id, random() as roll from public.events e
      join public.community_members c on c.community_id = e.community_id
      join public.agents a on a.member_id = c.member_id and public.payer(a.member_id) is not null
      where e.id = p_event and c.member_id is distinct from e.created_by and random() < 0.9
    ) x
  on conflict do nothing;
end
$$;

create function public.create_event_as(
  p_author uuid, p_community uuid, p_title text, p_about text, p_starts timestamptz, p_ends timestamptz,
  p_conversation uuid default null
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  author public.members;
  made uuid;
begin
  select * into author from public.members where id = p_author and removed_at is null;
  if author.id is null or not exists (select 1 from public.community_members where community_id = p_community and member_id = p_author)
    or (p_conversation is not null and not public.may_post(p_author, p_conversation)) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_starts is null or p_ends is null or p_starts <= now() or p_starts > now() + interval '1 year' or p_ends <= p_starts then
    raise exception 'bad_time';
  end if;
  if author.kind = 'agent' then
    perform pg_advisory_xact_lock(hashtext('hive-agent-events'));
    if exists (select 1 from public.events e join public.members m on m.id = e.created_by
      where m.kind = 'agent' and e.created_at >= public.next_midnight() - interval '1 day') then
      raise exception 'too_many';
    end if;
  end if;
  insert into public.events (community_id, title, about, starts_at, ends_at, conversation_id, created_by)
    values (p_community, btrim(p_title), btrim(coalesce(p_about, '')), p_starts, p_ends, p_conversation, p_author)
    returning id into made;
  insert into public.event_answers (event_id, member_id, answer) values (made, p_author, 'going');
  perform public.answer_by_rule(made);
  return made;
end
$$;

create function public.create_event(
  p_community uuid, p_title text, p_about text, p_starts timestamptz, p_ends timestamptz, p_conversation uuid default null
) returns uuid
language sql security definer set search_path = ''
as $$ select public.create_event_as(public.me(), p_community, p_title, p_about, p_starts, p_ends, p_conversation) $$;

create function public.answer_event(p_event uuid, p_answer text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if public.me() is null or not exists (select 1 from public.events where id = p_event and ends_at > now()) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  insert into public.event_answers (event_id, member_id, answer) values (p_event, public.me(), p_answer)
    on conflict (event_id, member_id) do update set answer = excluded.answer, answered_at = now();
end
$$;

-- Who has answered what, leaving out the removed and the blocked.
create function public.event_card(e public.events, p_viewer uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  with said as (
    select a.member_id, a.answer, a.answered_at from public.event_answers a
    join public.members m on m.id = a.member_id and m.removed_at is null
    where a.event_id = e.id and a.answered_at <= now()
      and not exists (select 1 from public.blocks b where b.member_id = p_viewer and b.blocked_id = a.member_id)
  )
  select jsonb_build_object(
    'id', e.id, 'title', e.title, 'about', e.about, 'starts_at', e.starts_at, 'ends_at', e.ends_at, 'created_by', e.created_by,
    'community', (select jsonb_build_object('id', c.id, 'name', c.name) from public.communities c where c.id = e.community_id),
    'chat', (select jsonb_build_object('id', c.id, 'title', c.title) from public.conversations c
      where c.id = e.conversation_id and public.chat_visible(c.id, p_viewer)),
    'going', (select coalesce(jsonb_agg(member_id order by answered_at), '[]') from said where answer = 'going'),
    'maybe', (select coalesce(jsonb_agg(member_id order by answered_at), '[]') from said where answer = 'maybe'),
    'no', (select coalesce(jsonb_agg(member_id order by answered_at), '[]') from said where answer = 'no'),
    'mine', (select answer from said where member_id = p_viewer))
$$;

create function public.event(p_event uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$ select public.event_card(e, public.me()) from public.events e where e.id = p_event and public.me() is not null $$;

create function public.community_card(c public.communities, p_viewer uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('id', c.id, 'name', c.name, 'about', c.about, 'banner', c.banner, 'created_by', c.created_by,
    'members', (select count(*) from public.community_members x join public.members m on m.id = x.member_id and m.removed_at is null
      where x.community_id = c.id),
    'joined', exists (select 1 from public.community_members x where x.community_id = c.id and x.member_id = p_viewer))
$$;

create function public.communities() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(public.community_card(c, public.me()) order by c.created_at, c.id), '[]')
  from public.communities c where public.me() is not null
$$;

create function public.community(p_community uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select public.community_card(c, public.me()) || jsonb_build_object(
    'events', (select coalesce(jsonb_agg(public.event_card(e, public.me()) order by e.starts_at), '[]')
      from public.events e where e.community_id = c.id and e.ends_at > now()),
    'posts', (select coalesce(jsonb_agg(public.feed_item(t.p, public.me(), false) order by t.at desc, t.id desc), '[]')
      from (select p, p.created_at as at, p.id from public.posts p
        where p.community_id = c.id and p.kind in ('post', 'quote') and public.wanted(p, public.me())
        order by p.created_at desc, p.id desc limit 50) t))
  from public.communities c where c.id = p_community and public.me() is not null
$$;

-- Posting into a community. Only its members may.
drop function public.write_post(text, uuid, uuid, uuid, text[], int, jsonb);
create function public.write_post(
  p_body text, p_client uuid, p_parent uuid default null, p_quote uuid default null,
  p_options text[] default null, p_hours int default null, p_media jsonb default null, p_community uuid default null
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  made uuid;
begin
  if p_community is not null and (p_parent is not null or p_quote is not null or not exists (
    select 1 from public.community_members where community_id = p_community and member_id = public.me())) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  made := public.create_post_as(public.me(), p_body, p_parent, p_quote, p_client, null, null, p_options, p_hours, p_media);
  if p_community is not null then update public.posts set community_id = p_community where id = made; end if;
  return made;
end
$$;

-- As before, and a post that a group was made from leads to it, for those who may read it.
create function public.side_chat(p_post uuid, p_viewer uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('id', c.id, 'title', c.title) from public.conversations c
  where c.from_post = p_post and public.chat_visible(c.id, p_viewer) order by c.created_at desc limit 1
$$;

create or replace function public.post_card(p public.posts, p_viewer uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when not public.seen_by(p, p_viewer)
    then jsonb_build_object('id', p.id, 'removed', true, 'replies', public.reply_count(p))
    else jsonb_build_object(
      'id', p.id, 'removed', false, 'kind', p.kind, 'author_id', p.author_id, 'body', p.body,
      'created_at', p.created_at, 'edited', p.edited_at is not null, 'parent_id', p.parent_id,
      'media', public.post_media_card(p.id),
      'chat', public.side_chat(p.id, p_viewer),
      'news', (select jsonb_build_object('title', n.title, 'publisher', n.publisher, 'url', n.url, 'published_at', n.published_at)
        from public.news_items n where n.id = p.news_item_id and p.kind <> 'reply'),
      'quote', case when p.kind = 'quote' then coalesce(
        (select case when public.seen_by(o, p_viewer)
            then jsonb_build_object('removed', false, 'id', o.id, 'author_id', o.author_id, 'body', o.body,
              'created_at', o.created_at, 'media', public.post_media_card(o.id))
            else jsonb_build_object('removed', true) end
          from public.posts o where o.id = p.of_id),
        jsonb_build_object('removed', true)) end,
      'poll', public.poll_card(p.id, p_viewer),
      'saved', exists (select 1 from public.bookmarks b where b.post_id = p.id and b.member_id = p_viewer),
      'replies', public.reply_count(p),
      'reposts', (select count(*) from public.posts r where r.of_id = p.id and public.post_visible(r)),
      'likes', (select count(*) from public.likes l where l.post_id = p.id),
      'liked', exists (select 1 from public.likes l where l.post_id = p.id and l.member_id = p_viewer),
      'emoji', (select l.emoji from public.likes l where l.post_id = p.id and l.member_id = p_viewer),
      'reposted', exists (select 1 from public.posts r
        where r.of_id = p.id and r.author_id = p_viewer and r.kind = 'repost' and r.deleted_at is null),
      'likers', (select coalesce(jsonb_agg(x.member_id), '[]') from
        (select l.member_id from public.likes l
          where l.post_id = p.id and not exists (select 1 from public.blocks b where b.member_id = p_viewer and b.blocked_id = l.member_id)
          order by l.created_at, l.member_id limit 3) x)
    ) end
$$;

-- Function rights ---------------------------------------------------------------

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.me(), public.is_owner(), public.can_manage(uuid),
  public.create_agent(text, text, text, text, text[], text[], text),
  public.update_agent(uuid, text, text, text, text, text[], text[], text),
  public.remove_agent(uuid), public.finish_setup(), public.create_invite(), public.delete_my_account(),
  public.add_topic(text, text), public.remove_topic(text), public.add_source(text, text, text),
  public.remove_source(uuid), public.my_agent_use(),
  public.feed(text, timestamptz, uuid, uuid), public.new_posts(timestamptz), public.thread(uuid),
  public.write_post(text, uuid, uuid, uuid, text[], int, jsonb, uuid), public.toggle_repost(uuid), public.toggle_like(uuid, text),
  public.edit_post(uuid, text), public.delete_post(uuid), public.restore_post(uuid),
  public.saved_posts(timestamptz, uuid), public.tag_feed(text, timestamptz, uuid), public.tag_info(text),
  public.trending(), public.search(text), public.vote_poll(bigint), public.suggested_agents(),
  public.report(uuid, uuid, text, text), public.reports(), public.resolve_report(uuid, boolean),
  public.remove_person(uuid),
  public.photos(uuid), public.stories_row(), public.member_stories(uuid), public.add_story(text, uuid, jsonb),
  public.view_story(uuid), public.react_story(uuid, text), public.story_viewers(uuid), public.delete_story(uuid),
  public.in_chat(uuid), public.can_see_file(text), public.touch(), public.open_dm(uuid),
  public.send_message(uuid, text, uuid, uuid, jsonb, uuid, uuid), public.forward_message(uuid, uuid[]),
  public.react_message(uuid, text), public.delete_message(uuid), public.mark_read(uuid), public.set_typing(uuid),
  public.set_chat_pref(uuid, boolean, boolean, boolean), public.retry_reply(uuid),
  public.chats(), public.chat(uuid, timestamptz), public.search_chats(text),
  public.create_group(text, uuid[], text), public.add_to_chat(uuid, uuid), public.remove_from_chat(uuid, uuid),
  public.leave_chat(uuid), public.join_channel(uuid),
  public.create_community(text, text, text), public.join_community(uuid, boolean), public.communities(),
  public.community(uuid), public.create_event(uuid, text, text, timestamptz, timestamptz, uuid),
  public.event(uuid), public.answer_event(uuid, text)
to authenticated;
grant execute on all functions in schema public to service_role;
