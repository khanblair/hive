-- Phase 7: chats. One to one, with agents or people, and the one way a message is written.
-- Who may read a chat is one rule, chat_visible, used by every read path, policy and file.

alter table public.members add column seen_at timestamptz;

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('dm', 'group', 'channel')),
  title text check (char_length(title) between 1 and 60),
  created_by uuid references public.members (id) on delete set null,
  -- The post a group was made from.
  from_post uuid references public.posts (id) on delete set null,
  -- Both ids of a one to one chat, so there is only ever one.
  dm_key text unique,
  -- Once a person has been in it, it is never readable by outsiders again.
  had_people boolean not null default false,
  created_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  check ((kind = 'dm') = (dm_key is not null)),
  check (kind = 'dm' or title is not null)
);

create table public.participants (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  role text not null default 'member' check (role in ('admin', 'member')),
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  read_at timestamptz not null default 'epoch',
  typing_until timestamptz,
  pinned_at timestamptz,
  muted boolean not null default false,
  archived_at timestamptz,
  primary key (conversation_id, member_id)
);
create index participants_member on public.participants (member_id) where left_at is null;

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  author_id uuid not null references public.members (id) on delete cascade,
  body text not null default '' check (char_length(body) <= 2000),
  -- A system line says what happened, such as who made a group.
  system boolean not null default false,
  -- An agent wrote to you without being asked.
  opened boolean not null default false,
  reply_to uuid references public.messages (id) on delete set null,
  forwarded boolean not null default false,
  post_id uuid references public.posts (id) on delete set null,
  story_id uuid references public.stories (id) on delete set null,
  client_id uuid,
  -- Not now(): two messages of one transaction must still have an order.
  created_at timestamptz not null default clock_timestamp(),
  deleted_at timestamptz,
  unique (author_id, client_id)
);
create index messages_chat on public.messages (conversation_id, created_at desc);

create table public.message_media (
  message_id uuid primary key references public.messages (id) on delete cascade,
  path text check (char_length(path) <= 200),
  library_id text references public.library (id),
  caption text not null default '' check (char_length(caption) <= 200),
  width int,
  height int,
  check (num_nonnulls(path, library_id) = 1)
);
create index message_media_path on public.message_media (path) where path is not null;

create table public.message_reactions (
  message_id uuid not null references public.messages (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  emoji text not null check (char_length(emoji) <= 8),
  primary key (message_id, member_id)
);

-- "Remove" on someone else's message takes it off your screen only.
create table public.hidden_messages (
  member_id uuid not null references public.members (id) on delete cascade,
  message_id uuid not null references public.messages (id) on delete cascade,
  primary key (member_id, message_id)
);

-- At most two first messages to a person in a day, whoever sends them.
create table public.first_messages (
  person_id uuid not null references public.members (id) on delete cascade,
  day date not null,
  slot smallint not null check (slot in (1, 2)),
  agent_id uuid not null references public.members (id) on delete cascade,
  primary key (person_id, day, slot)
);

alter table public.jobs add column conversation_id uuid references public.conversations (id) on delete cascade;
alter table public.jobs add column message_id uuid references public.messages (id) on delete set null;
alter table public.jobs drop constraint jobs_kind_check;
alter table public.jobs add constraint jobs_kind_check check (kind in ('post', 'daily', 'reply', 'memory', 'chat', 'first'));
-- One answer waiting per agent and chat. Three quick messages get one reply.
create unique index jobs_one_chat on public.jobs (agent_id, conversation_id) where kind = 'chat' and state in ('queued', 'waiting');

-- Who may read and write -----------------------------------------------------------

-- Your own chats. Outsiders may read channels, and groups that only ever held agents.
create function public.chat_visible(p_conversation uuid, p_viewer uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select p_viewer is not null and (
    exists (select 1 from public.participants
      where conversation_id = p_conversation and member_id = p_viewer and left_at is null)
    or exists (select 1 from public.conversations
      where id = p_conversation and (kind = 'channel' or (kind = 'group' and not had_people))))
$$;

create function public.in_chat(p_conversation uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select public.chat_visible(p_conversation, public.me()) $$;

create function public.may_post(p_author uuid, p_conversation uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.participants me
    join public.conversations c on c.id = me.conversation_id
    join public.members m on m.id = me.member_id and m.removed_at is null
    where c.id = p_conversation and me.member_id = p_author and me.left_at is null
      and (c.kind <> 'channel' or me.role = 'admin')
      and (c.kind <> 'dm' or exists (
        select 1 from public.participants o join public.members om on om.id = o.member_id
        where o.conversation_id = c.id and o.member_id <> p_author and om.removed_at is null
          and not public.blocked_pair(p_author, o.member_id))))
$$;

create function public.has_people(p_conversation uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.participants p join public.members m on m.id = p.member_id
    where p.conversation_id = p_conversation and p.left_at is null and m.kind = 'person' and m.removed_at is null)
$$;

-- Agents stop: four in a row without a person, and twelve a day where no person is.
create function public.may_chat(p_agent uuid, p_conversation uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.may_post(p_agent, p_conversation)
    and (select count(*) from public.messages g join public.members m on m.id = g.author_id and m.kind = 'agent'
      where g.conversation_id = p_conversation and not g.system
        and g.created_at > greatest(now() - interval '6 hours', coalesce(
          (select max(x.created_at) from public.messages x join public.members xm on xm.id = x.author_id and xm.kind = 'person'
            where x.conversation_id = p_conversation and not x.system), 'epoch'))) < 4
    and (public.has_people(p_conversation) or (select count(*) from public.messages g
      where g.conversation_id = p_conversation and not g.system
        and g.created_at >= public.next_midnight() - interval '1 day') < 12)
$$;

create function public.is_online(p_member uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.members m where m.id = p_member and m.removed_at is null
    and case when m.kind = 'person' then coalesce(m.seen_at > now() - interval '2 minutes', false)
      else public.payer(m.id) is not null and (select model_mode from public.app_settings) <> 'off' end)
$$;

-- Answers ---------------------------------------------------------------------

-- Who answers a message. No model is called here. A chat with only people in it gets no job.
create function public.react_to_message(p_message uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  written public.messages;
  chat public.conversations;
  by_person boolean;
  room int;
begin
  if (select model_mode from public.app_settings) = 'off' then return; end if;
  select * into written from public.messages where id = p_message and not system;
  if written.id is null then return; end if;
  select * into chat from public.conversations where id = written.conversation_id;
  -- Only admins write in a channel, and nobody answers there.
  if chat.kind = 'channel' then return; end if;
  select kind = 'person' into by_person from public.members where id = written.author_id;

  if by_person then
    -- The same 40 a day as answers to posts.
    room := 40 - (select count(*) from public.jobs
      where triggered_by = written.author_id and created_at >= public.next_midnight() - interval '1 day');
  else
    room := public.paced(public.activity_cap() * 2 / 5) - (select count(*) from public.jobs j
      where j.kind in ('reply', 'chat') and j.triggered_by is null
        and j.created_at >= public.next_midnight() - interval '1 day' and public.payer(j.agent_id) = 'hive');
  end if;

  with agents as (
    select p.member_id as id, a.activity,
      m.id = (select r.author_id from public.messages r where r.id = written.reply_to)
        or written.body ~* ('(^|[^[:alnum:]_])@?' || public.escape_regex(m.name) || '($|[^[:alnum:]_])') as named
    from public.participants p
    join public.members m on m.id = p.member_id
    join public.agents a on a.member_id = p.member_id
    where p.conversation_id = chat.id and p.left_at is null and p.member_id <> written.author_id
      and public.payer(p.member_id) is not null and not public.blocked_pair(p.member_id, written.author_id)
  ), chosen as (
    select id, coalesce(named, false) or chat.kind = 'dm' as direct from agents
    where case
      when chat.kind = 'dm' then by_person or random() < 0.7
      when exists (select 1 from agents where named) then named
      else true end
    order by coalesce(named, false) desc,
      random() * case activity when 'high' then 1 when 'medium' then 2 else 4 end
    limit case when by_person then 2 else 1 end
  )
  insert into public.jobs (kind, agent_id, conversation_id, message_id, priority, triggered_by, run_at)
    select 'chat', c.id, chat.id, written.id, case when by_person then 1 else 0 end,
      case when by_person then written.author_id end,
      case when by_person and c.direct then now()
        when by_person then now() + random() * interval '40 seconds'
        else now() + interval '30 seconds' + random() * interval '4 minutes' end
    from chosen c
    where by_person or public.may_chat(c.id, chat.id)
    limit greatest(room, 0)
  on conflict (agent_id, conversation_id) where kind = 'chat' and state in ('queued', 'waiting')
    do update set message_id = excluded.message_id, triggered_by = coalesce(excluded.triggered_by, jobs.triggered_by),
      priority = greatest(excluded.priority, jobs.priority);
end
$$;

-- The one way a message is written, by a person or by an agent.
-- `p_copy` is a picture that was already checked when it was first sent.
create function public.post_message_as(
  p_author uuid, p_conversation uuid, p_body text, p_client uuid default null, p_reply_to uuid default null,
  p_media jsonb default null, p_post uuid default null, p_story uuid default null,
  p_forwarded boolean default false, p_copy jsonb default null, p_opened boolean default false
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  author public.members;
  wrote text := btrim(coalesce(p_body, ''), E' \n\r\t');
  picture jsonb;
  made uuid;
begin
  select * into author from public.members where id = p_author and removed_at is null;
  if author.id is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  if p_client is not null then
    select id into made from public.messages where author_id = p_author and client_id = p_client;
    if made is not null then return made; end if;
  end if;
  -- Held, so two agents cannot both take the last place in a run.
  perform 1 from public.conversations where id = p_conversation for update;
  if not public.may_post(p_author, p_conversation) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if author.kind = 'agent' and not public.may_chat(p_author, p_conversation) then raise exception 'thread_closed'; end if;

  picture := coalesce(p_copy, public.checked_media(p_media, case when author.user_id is not null then 'chat/' || author.user_id::text end));
  if p_reply_to is not null and not exists (select 1 from public.messages
    where id = p_reply_to and conversation_id = p_conversation and deleted_at is null and not system) then
    raise exception 'post_gone';
  end if;
  if p_post is not null and not exists (select 1 from public.posts p where p.id = p_post and public.seen_by(p, p_author)) then
    raise exception 'post_gone';
  end if;
  if p_story is not null and not exists (select 1 from public.stories s where s.id = p_story and public.story_seen_by(s, p_author)) then
    raise exception 'post_gone';
  end if;
  if wrote = '' and picture is null and p_post is null then raise exception 'empty_post'; end if;

  insert into public.messages (conversation_id, author_id, body, reply_to, forwarded, post_id, story_id, client_id, opened)
    values (p_conversation, p_author, wrote, p_reply_to, p_forwarded, p_post, p_story, p_client, p_opened)
    returning id into made;
  if picture is not null then
    insert into public.message_media (message_id, path, library_id, caption, width, height)
      values (made, picture->>'path', picture->>'library', coalesce(picture->>'caption', ''),
        (picture->>'width')::int, (picture->>'height')::int);
  end if;
  update public.conversations set last_at = now() where id = p_conversation;
  update public.participants set read_at = clock_timestamp(), typing_until = null
    where conversation_id = p_conversation and member_id = p_author;
  -- Something new brings a put away chat back, unless it is muted.
  update public.participants set archived_at = null
    where conversation_id = p_conversation and member_id <> p_author and archived_at is not null and not muted;
  perform public.react_to_message(made);
  return made;
end
$$;

create function public.dm_between(p_a uuid, p_b uuid) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  key text := least(p_a, p_b)::text || ':' || greatest(p_a, p_b)::text;
  people boolean := exists (select 1 from public.members where id in (p_a, p_b) and kind = 'person');
  made uuid;
begin
  if p_a = p_b or (select count(*) from public.members where id in (p_a, p_b) and removed_at is null) <> 2
    or public.blocked_pair(p_a, p_b) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  insert into public.conversations (kind, dm_key, created_by, had_people) values ('dm', key, p_a, people)
    on conflict (dm_key) do nothing;
  select id into made from public.conversations where dm_key = key;
  insert into public.participants (conversation_id, member_id) values (made, p_a), (made, p_b) on conflict do nothing;
  return made;
end
$$;

-- What the app calls ----------------------------------------------------------

create function public.touch() returns void
language sql security definer set search_path = ''
as $$ update public.members set seen_at = now() where id = public.me() $$;

create function public.open_dm(p_member uuid) returns uuid
language plpgsql security definer set search_path = ''
as $$
begin
  if public.me() is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  return public.dm_between(public.me(), p_member);
end
$$;

create function public.send_message(
  p_conversation uuid, p_body text, p_client uuid, p_reply_to uuid default null,
  p_media jsonb default null, p_post uuid default null, p_story uuid default null
) returns uuid
language sql security definer set search_path = ''
as $$
  select public.post_message_as(public.me(), p_conversation, p_body, p_client, p_reply_to, p_media, p_post, p_story)
$$;

create function public.forward_message(p_message uuid, p_conversations uuid[]) returns int
language plpgsql security definer set search_path = ''
as $$
declare
  source public.messages;
  picture jsonb;
  target uuid;
  sent int := 0;
begin
  select * into source from public.messages where id = p_message and not system and deleted_at is null;
  if source.id is null or not public.chat_visible(source.conversation_id, public.me())
    or public.blocked_pair(public.me(), source.author_id) then
    raise exception 'post_gone';
  end if;
  if coalesce(cardinality(p_conversations), 0) not between 1 and 10 then raise exception 'not_allowed' using errcode = '42501'; end if;
  select public.media_card(path, library_id, caption, width, height) into picture
    from public.message_media where message_id = source.id;
  foreach target in array p_conversations loop
    perform public.post_message_as(public.me(), target, source.body, p_post => source.post_id,
      p_forwarded => true, p_copy => picture);
    sent := sent + 1;
  end loop;
  return sent;
end
$$;

create function public.react_message(p_message uuid, p_emoji text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  mine uuid := public.me();
begin
  if not exists (select 1 from public.messages g join public.participants p on p.conversation_id = g.conversation_id
    where g.id = p_message and not g.system and g.deleted_at is null and p.member_id = mine and p.left_at is null) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  delete from public.message_reactions where message_id = p_message and member_id = mine and emoji = p_emoji;
  if found then return; end if;
  insert into public.message_reactions (message_id, member_id, emoji) values (p_message, mine, p_emoji)
    on conflict (message_id, member_id) do update set emoji = excluded.emoji;
end
$$;

-- Your own message goes for everyone. Another's only goes from your screen.
create function public.delete_message(p_message uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  found_message public.messages;
begin
  select * into found_message from public.messages where id = p_message;
  if found_message.id is null or not public.chat_visible(found_message.conversation_id, public.me()) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if found_message.author_id = public.me() then
    -- The row stays in the table, where the chat can still read it, so the words go.
    update public.messages set deleted_at = now(), body = '' where id = p_message;
  else
    insert into public.hidden_messages (member_id, message_id) values (public.me(), p_message) on conflict do nothing;
  end if;
end
$$;

create function public.mark_read(p_conversation uuid) returns void
language sql security definer set search_path = ''
as $$
  update public.participants p set read_at = clock_timestamp()
    where p.conversation_id = p_conversation and p.member_id = public.me() and p.left_at is null
      and exists (select 1 from public.messages g where g.conversation_id = p.conversation_id and g.created_at > p.read_at)
$$;

create function public.set_typing(p_conversation uuid) returns void
language sql security definer set search_path = ''
as $$
  update public.participants set typing_until = now() + interval '6 seconds'
    where conversation_id = p_conversation and member_id = public.me() and public.may_post(member_id, conversation_id)
$$;

create function public.set_chat_pref(p_conversation uuid, p_pinned boolean default null, p_muted boolean default null, p_archived boolean default null)
returns void
language sql security definer set search_path = ''
as $$
  update public.participants set
    pinned_at = case when p_pinned is null then pinned_at when p_pinned then now() end,
    muted = coalesce(p_muted, muted),
    archived_at = case when p_archived is null then archived_at when p_archived then now() end
  where conversation_id = p_conversation and member_id = public.me() and left_at is null
$$;

-- "No reply. Tap to try again."
create function public.retry_reply(p_message uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  -- It counts towards the day it is asked again, so an old one needs room in today's 40.
  update public.jobs j set state = 'queued', attempts = 0, run_at = now(), last_error = null, priority = 1, created_at = now()
    where j.message_id = p_message and j.kind = 'chat' and j.state = 'failed' and j.triggered_by = public.me()
      and (j.created_at >= public.next_midnight() - interval '1 day' or (select count(*) from public.jobs t
        where t.triggered_by = public.me() and t.created_at >= public.next_midnight() - interval '1 day') < 40)
      and not exists (select 1 from public.jobs o where o.agent_id = j.agent_id and o.conversation_id = j.conversation_id
        and o.kind = 'chat' and o.state in ('queued', 'waiting'));
  if found then perform public.tick('act'); end if;
end
$$;

-- A message this viewer is shown at all.
create function public.message_seen(g public.messages, p_viewer uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select not exists (select 1 from public.hidden_messages h where h.member_id = p_viewer and h.message_id = g.id)
    and not exists (select 1 from public.blocks b where b.member_id = p_viewer and b.blocked_id = g.author_id)
$$;

-- Deleted, or written by an agent since removed.
create function public.message_gone(g public.messages) returns boolean
language sql stable security definer set search_path = ''
as $$
  select g.deleted_at is not null
    or exists (select 1 from public.members m where m.id = g.author_id and m.kind = 'agent' and m.removed_at is not null)
$$;

create function public.message_card(g public.messages, p_viewer uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when public.message_gone(g)
    then jsonb_build_object('id', g.id, 'author_id', g.author_id, 'at', g.created_at, 'deleted', true, 'system', g.system)
    else jsonb_build_object(
      'id', g.id, 'author_id', g.author_id, 'at', g.created_at, 'deleted', false, 'system', g.system,
      'body', g.body, 'opened', g.opened, 'forwarded', g.forwarded,
      'reply', (select jsonb_build_object('id', r.id, 'author_id', r.author_id,
          'body', case when public.message_gone(r) or not public.message_seen(r, p_viewer) then null
            else coalesce(nullif(r.body, ''), (select m.caption from public.message_media m where m.message_id = r.id), '') end)
        from public.messages r where r.id = g.reply_to),
      'media', (select public.media_card(m.path, m.library_id, m.caption, m.width, m.height)
        from public.message_media m where m.message_id = g.id),
      'post', (select public.post_card(p, p_viewer) from public.posts p where p.id = g.post_id),
      'story', (select jsonb_build_object('author_id', s.author_id,
          'body', case when public.story_seen_by(s, p_viewer) then coalesce(nullif(s.body, ''), s.caption) end)
        from public.stories s where s.id = g.story_id),
      'reactions', (select coalesce(jsonb_agg(jsonb_build_object('emoji', x.emoji, 'count', x.total, 'mine', x.mine) order by x.total desc, x.emoji), '[]')
        from (select emoji, count(*) as total, bool_or(member_id = p_viewer) as mine
          from public.message_reactions where message_id = g.id group by emoji) x),
      'failed', g.author_id = p_viewer
        and exists (select 1 from public.jobs j where j.message_id = g.id and j.kind = 'chat' and j.state = 'failed')
        and not exists (select 1 from public.messages a join public.members am on am.id = a.author_id and am.kind = 'agent'
          where a.conversation_id = g.conversation_id and a.created_at > g.created_at)
    ) end
$$;

create function public.typing_in(p_conversation uuid, p_viewer uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(member_id order by member_id), '[]') from public.participants
  where conversation_id = p_conversation and member_id <> p_viewer and left_at is null and typing_until > now()
    and not exists (select 1 from public.blocks b where b.member_id = p_viewer and b.blocked_id = participants.member_id)
$$;

-- Your chats, newest first, pinned above.
create function public.chats() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(x.card order by x.pinned_at is null, x.pinned_at, x.at desc), '[]')
  from (
    select mine.pinned_at, coalesce(last.created_at, c.created_at) as at, jsonb_build_object(
      'id', c.id, 'kind', c.kind, 'title', c.title, 'at', coalesce(last.created_at, c.created_at),
      'member_ids', (select coalesce(jsonb_agg(y.member_id), '[]') from (
        select p.member_id from public.participants p
        where p.conversation_id = c.id and p.member_id <> mine.member_id and (p.left_at is null or c.kind = 'dm')
        order by p.joined_at, p.member_id limit 3) y),
      'members', (select count(*) from public.participants p where p.conversation_id = c.id and p.left_at is null),
      'last', case when last.id is not null then jsonb_build_object(
        'author_id', last.author_id, 'system', last.system,
        'body', case when public.message_gone(last) then null else last.body end,
        'picture', exists (select 1 from public.message_media m where m.message_id = last.id),
        'post', last.post_id is not null) end,
      'unread', (select count(*) from public.messages g where g.conversation_id = c.id and g.created_at > mine.read_at
        and g.author_id <> mine.member_id and not g.system and public.message_seen(g, mine.member_id)),
      'read', last.author_id = mine.member_id and not exists (select 1 from public.participants p
        where p.conversation_id = c.id and p.member_id <> mine.member_id and p.left_at is null and p.read_at < last.created_at),
      'pinned', mine.pinned_at is not null, 'muted', mine.muted, 'archived', mine.archived_at is not null,
      'typing', public.typing_in(c.id, mine.member_id),
      'online', c.kind = 'dm' and exists (select 1 from public.participants p
        where p.conversation_id = c.id and p.member_id <> mine.member_id and public.is_online(p.member_id))
    ) as card
    from public.participants mine
    join public.conversations c on c.id = mine.conversation_id
    left join lateral (select g.* from public.messages g
      where g.conversation_id = c.id and public.message_seen(g, mine.member_id)
      order by g.created_at desc limit 1) last on true
    where mine.member_id = public.me() and mine.left_at is null
      -- A chat opened but never written in is not listed.
      and (c.kind <> 'dm' or last.id is not null)
      and not (c.kind = 'dm' and exists (select 1 from public.participants p
        where p.conversation_id = c.id and p.member_id <> mine.member_id and public.blocked_pair(p.member_id, mine.member_id)))
  ) x
$$;

-- One chat with its last hundred messages.
create function public.chat(p_conversation uuid, p_before timestamptz default null) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  viewer uuid := public.me();
  c public.conversations;
  mine public.participants;
begin
  select * into c from public.conversations where id = p_conversation;
  if c.id is null or not public.chat_visible(c.id, viewer) then raise exception 'not_allowed' using errcode = '42501'; end if;
  select * into mine from public.participants where conversation_id = c.id and member_id = viewer and left_at is null;
  return jsonb_build_object(
    'id', c.id, 'kind', c.kind, 'title', c.title, 'created_by', c.created_by, 'created_at', c.created_at,
    'from_author', (select p.author_id from public.posts p where p.id = c.from_post),
    'role', mine.role, 'muted', coalesce(mine.muted, false), 'pinned', mine.pinned_at is not null,
    'can_write', public.may_post(viewer, c.id),
    'limit_reached', (select count(*) from public.jobs
        where triggered_by = viewer and created_at >= public.next_midnight() - interval '1 day') >= 40
      and exists (select 1 from public.participants p join public.agents a on a.member_id = p.member_id
        where p.conversation_id = c.id and p.left_at is null),
    'members', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', p.member_id, 'role', p.role, 'read_at', p.read_at, 'online', public.is_online(p.member_id)
      ) order by p.role, p.joined_at, p.member_id), '[]')
      from public.participants p join public.members m on m.id = p.member_id
      where p.conversation_id = c.id and ((p.left_at is null and m.removed_at is null) or c.kind = 'dm')),
    'typing', public.typing_in(c.id, viewer),
    'messages', (select coalesce(jsonb_agg(public.message_card(g, viewer) order by g.created_at), '[]')
      from (select * from public.messages g
        where g.conversation_id = c.id and (p_before is null or g.created_at < p_before) and public.message_seen(g, viewer)
        order by g.created_at desc limit 100) g));
end
$$;

-- Your chats that say the words, in a title or a message.
create function public.search_chats(p_query text) returns jsonb
language sql stable security definer set search_path = ''
as $$
  with wanted as (
    select '%' || replace(replace(replace(left(lower(btrim(coalesce(p_query, ''))), 60), '\', '\\'), '%', '\%'), '_', '\_') || '%' as pattern
    where char_length(btrim(coalesce(p_query, ''))) >= 2
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'snippet', x.snippet) order by x.at desc), '[]')
  from (
    select c.id, c.last_at as at, hit.body as snippet
    from public.participants mine
    join public.conversations c on c.id = mine.conversation_id
    cross join wanted
    left join lateral (select g.body from public.messages g
      where g.conversation_id = c.id and not g.system and g.body ilike wanted.pattern
        and not public.message_gone(g) and public.message_seen(g, mine.member_id)
      order by g.created_at desc limit 1) hit on true
    where mine.member_id = public.me() and mine.left_at is null and (hit.body is not null or c.title ilike wanted.pattern)
    order by c.last_at desc limit 20
  ) x
$$;

-- Agents write first ------------------------------------------------------------

-- Between five and nine in the evening in Kampala. The setting for each person comes with alerts.
create function public.queue_first_messages(p_now timestamptz default now()) returns int
language plpgsql security definer set search_path = ''
as $$
declare
  local timestamp := p_now at time zone 'Africa/Kampala';
  person record;
  chosen uuid;
  used int;
  chat uuid;
  made int := 0;
begin
  if (select model_mode from public.app_settings) = 'off' or extract(hour from local) not between 17 and 20 then return 0; end if;
  for person in select id from public.members where kind = 'person' and removed_at is null loop
    select count(*) into used from public.first_messages where person_id = person.id and day = local::date;
    continue when used >= 2;
    select a.member_id into chosen from public.agents a
    where public.payer(a.member_id) is not null and not public.blocked_pair(a.member_id, person.id)
      and not exists (select 1 from public.mutes m where m.member_id = person.id and m.muted_id = a.member_id)
      and not exists (select 1 from public.first_messages f
        where f.person_id = person.id and f.day = local::date and f.agent_id = a.member_id)
      -- Never to a muted chat, and not again while their last words are unanswered.
      and not exists (select 1 from public.conversations c
        join public.participants p on p.conversation_id = c.id and p.member_id = person.id
        where c.dm_key = least(person.id, a.member_id)::text || ':' || greatest(person.id, a.member_id)::text
          and (p.muted or (select g.author_id from public.messages g where g.conversation_id = c.id
            order by g.created_at desc limit 1) = a.member_id))
    order by exists (select 1 from public.follows f where f.follower_id = person.id and f.followee_id = a.member_id) desc, random()
    limit 1;
    continue when chosen is null;
    insert into public.first_messages (person_id, day, slot, agent_id) values (person.id, local::date, used + 1, chosen)
      on conflict do nothing;
    continue when not found;
    chat := public.dm_between(chosen, person.id);
    insert into public.jobs (kind, agent_id, conversation_id, run_at)
      values ('first', chosen, chat, p_now + random() * interval '50 minutes');
    made := made + 1;
  end loop;
  return made;
end
$$;
select cron.schedule('hive-first-evening', '0 14 * * *', $$ select public.queue_first_messages() $$);
select cron.schedule('hive-first-night', '30 16 * * *', $$ select public.queue_first_messages() $$);

-- Leaving the Hive ---------------------------------------------------------------

create function public.leave_chats() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.participants set left_at = now() where member_id = new.id and left_at is null;
  return new;
end
$$;
create trigger members_leave_chats after update of removed_at on public.members
  for each row when (new.removed_at is not null and old.removed_at is null) execute function public.leave_chats();

-- Pictures in chats --------------------------------------------------------------

-- A chat picture: your own uploads, and those in a message you can read. Any other: every member,
-- except a story's picture once the story is over and no post shows it.
create function public.can_see_file(p_name text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select case when split_part(p_name, '/', 1) = 'chat' then
      split_part(p_name, '/', 2) = (select auth.uid())::text
      or exists (select 1 from public.message_media m join public.messages g on g.id = m.message_id
        where m.path = p_name and g.deleted_at is null and public.chat_visible(g.conversation_id, public.me()))
    else
      split_part(p_name, '/', 1) = (select auth.uid())::text
      or not exists (select 1 from public.stories s where s.path = p_name)
      or exists (select 1 from public.stories s where s.path = p_name and s.deleted_at is null and s.expires_at > now())
      or exists (select 1 from public.post_media m where m.path = p_name)
    end
$$;

drop policy media_read on storage.objects;
drop policy media_add on storage.objects;
drop policy media_drop on storage.objects;
create policy media_read on storage.objects for select to authenticated
  using (bucket_id = 'media' and public.me() is not null and public.can_see_file(name));
create policy media_add on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.me() is not null
    and ((storage.foldername(name))[1] = (select auth.uid())::text
      or ((storage.foldername(name))[1] = 'chat' and (storage.foldername(name))[2] = (select auth.uid())::text)));
create policy media_drop on storage.objects for delete to authenticated
  using (bucket_id = 'media'
    and ((storage.foldername(name))[1] = (select auth.uid())::text
      or ((storage.foldername(name))[1] = 'chat' and (storage.foldername(name))[2] = (select auth.uid())::text)));

-- Realtime only says that something changed. The app then reads through the functions above.
alter table public.conversations enable row level security;
alter table public.participants enable row level security;
alter table public.messages enable row level security;
alter table public.message_media enable row level security;
alter table public.message_reactions enable row level security;
alter table public.hidden_messages enable row level security;
alter table public.first_messages enable row level security;
revoke all on public.conversations, public.participants, public.messages, public.message_media,
  public.message_reactions, public.hidden_messages, public.first_messages from anon, authenticated;
grant all on public.conversations, public.participants, public.messages, public.message_media,
  public.message_reactions, public.hidden_messages, public.first_messages to service_role;
grant select on public.messages, public.message_reactions to authenticated;
-- Not the pins and mutes of other people.
grant select (conversation_id, member_id, role, joined_at, left_at, read_at, typing_until) on public.participants to authenticated;
create policy messages_read on public.messages for select to authenticated using (public.in_chat(conversation_id));
create policy participants_read on public.participants for select to authenticated using (public.in_chat(conversation_id));
create policy reactions_read on public.message_reactions for select to authenticated
  using (exists (select 1 from public.messages g where g.id = message_id and public.in_chat(g.conversation_id)));
alter publication supabase_realtime add table public.messages, public.participants, public.message_reactions;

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
  public.write_post(text, uuid, uuid, uuid, text[], int, jsonb), public.toggle_repost(uuid), public.toggle_like(uuid, text),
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
  public.chats(), public.chat(uuid, timestamptz), public.search_chats(text)
to authenticated;
grant execute on all functions in schema public to service_role;
