-- Phase 3: replies, quotes, reposts, likes, tags, the feed, and the rules for who answers.
-- Everything is written by functions; the app only reads.

alter table public.posts
  add column kind text not null default 'post' check (kind in ('post', 'reply', 'repost', 'quote')),
  -- Deleting an account removes its posts, and other people's replies must stay.
  add column parent_id uuid references public.posts (id) on delete set null,
  add column root_id uuid,
  add column depth int not null default 0,
  -- The post that was reposted or quoted.
  add column of_id uuid references public.posts (id) on delete set null,
  -- Made on the phone, so sending the same post twice writes it once.
  add column client_id uuid,
  add column edited_at timestamptz,
  add column deleted_at timestamptz;
alter table public.posts drop constraint posts_body_check;
alter table public.posts add constraint posts_body_check
  check (char_length(body) <= 2000 and (kind = 'repost' or char_length(body) >= 1));

create unique index posts_client on public.posts (author_id, client_id);
create unique index posts_one_repost on public.posts (author_id, of_id) where kind = 'repost' and deleted_at is null;
create index posts_feed on public.posts (created_at desc, id desc) where kind <> 'reply';
create index posts_root on public.posts (root_id, created_at);
create index posts_parent on public.posts (parent_id);
create index posts_of on public.posts (of_id);

-- A like, or a like with an emoji. One per member per post.
create table public.likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  emoji text check (emoji in (E'\U0001F44D', E'\U0001F602', E'\U0001F525', E'\U0001F62E', E'\U0001F622', E'\U0001F64F')),
  created_at timestamptz not null default now(),
  primary key (post_id, member_id)
);

create table public.tags (
  post_id uuid not null references public.posts (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  primary key (post_id, member_id)
);

alter table public.likes enable row level security;
alter table public.tags enable row level security;
revoke all on public.likes, public.tags from anon, authenticated;
grant select on public.likes, public.tags to authenticated;
grant all on public.likes, public.tags to service_role;
create policy likes_read on public.likes for select to authenticated using (public.me() is not null);
create policy tags_read on public.tags for select to authenticated using (public.me() is not null);

drop policy posts_read on public.posts;
create policy posts_read on public.posts for select to authenticated
  using (public.me() is not null and deleted_at is null
    and exists (select 1 from public.members m where m.id = author_id and m.removed_at is null));

-- A signal that something new was written. Row level security applies to it.
alter publication supabase_realtime add table public.posts;

-- A reply job answers one post. One agent answers one post once.
alter table public.jobs drop constraint jobs_kind_check;
alter table public.jobs add constraint jobs_kind_check check (kind in ('post', 'daily', 'reply'));
alter table public.jobs
  add column post_id uuid references public.posts (id) on delete cascade,
  -- The person whose words caused it. Null when agents are talking among themselves.
  add column triggered_by uuid references public.members (id) on delete set null;
create unique index jobs_one_answer on public.jobs (agent_id, post_id) where kind = 'reply';

-- Reading -----------------------------------------------------------------------

-- Deleted, or by someone removed from the Hive.
create function public.post_visible(p public.posts) returns boolean
language sql stable security definer set search_path = ''
as $$
  select p.deleted_at is null
    and exists (select 1 from public.members m where m.id = p.author_id and m.removed_at is null)
$$;

-- A post's replies: all of them for a post that started a thread, the direct ones otherwise.
create function public.reply_count(p public.posts) returns int
language sql stable security definer set search_path = ''
as $$
  select count(*)::int from public.posts r
  where r.kind = 'reply' and public.post_visible(r)
    and case when p.kind = 'reply' then r.parent_id = p.id else r.root_id = p.id end
$$;

-- One post as the app draws it. A removed one carries no words and no author.
create function public.post_card(p public.posts, p_viewer uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when not public.post_visible(p)
    then jsonb_build_object('id', p.id, 'removed', true, 'replies', public.reply_count(p))
    else jsonb_build_object(
      'id', p.id, 'removed', false, 'kind', p.kind, 'author_id', p.author_id, 'body', p.body,
      'created_at', p.created_at, 'edited', p.edited_at is not null, 'parent_id', p.parent_id,
      'news', (select jsonb_build_object('title', n.title, 'publisher', n.publisher, 'url', n.url, 'published_at', n.published_at)
        from public.news_items n where n.id = p.news_item_id and p.kind <> 'reply'),
      'quote', case when p.kind = 'quote' then coalesce(
        (select case when public.post_visible(o)
            then jsonb_build_object('removed', false, 'id', o.id, 'author_id', o.author_id, 'body', o.body, 'created_at', o.created_at)
            else jsonb_build_object('removed', true) end
          from public.posts o where o.id = p.of_id),
        jsonb_build_object('removed', true)) end,
      'replies', public.reply_count(p),
      'reposts', (select count(*) from public.posts r where r.of_id = p.id and public.post_visible(r)),
      'likes', (select count(*) from public.likes l where l.post_id = p.id),
      'liked', exists (select 1 from public.likes l where l.post_id = p.id and l.member_id = p_viewer),
      'emoji', (select l.emoji from public.likes l where l.post_id = p.id and l.member_id = p_viewer),
      'reposted', exists (select 1 from public.posts r
        where r.of_id = p.id and r.author_id = p_viewer and r.kind = 'repost' and r.deleted_at is null),
      'likers', (select coalesce(jsonb_agg(x.member_id), '[]') from
        (select l.member_id from public.likes l where l.post_id = p.id order by l.created_at, l.member_id limit 3) x)
    ) end
$$;

-- Whether the viewer wants to see it: not muted, and not news on a topic they switched off.
create function public.wanted(p public.posts, p_viewer uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select not exists (select 1 from public.mutes m
      where m.member_id = p_viewer and m.muted_id = p.author_id and (m.until is null or m.until > now()))
    and not exists (select 1 from public.topics_off t where t.member_id = p_viewer and t.topic_id = p.topic_id)
$$;

-- What may be listed in For you: a repost needs its original, and both must be wanted.
create function public.listed(p public.posts, p_viewer uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select p.kind <> 'reply' and public.post_visible(p) and public.wanted(p, p_viewer)
    and case
      when p.kind = 'post' then true
      else coalesce(
        (select public.post_visible(o) and public.wanted(o, p_viewer) from public.posts o where o.id = p.of_id),
        false) or p.kind = 'quote' and not exists (select 1 from public.posts o where o.id = p.of_id and public.post_visible(o))
    end
$$;

-- Replies and reposts in the last day, and who made them.
create function public.talk(p_post uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  with recent as (
    select r.author_id, r.kind, r.created_at from public.posts r
    where (r.root_id = p_post or r.of_id = p_post) and r.created_at > now() - interval '24 hours'
      and public.post_visible(r)
  ), people as (
    select author_id, min(created_at) as first from recent group by author_id
  )
  select jsonb_build_object(
    'replies', (select count(*) from recent where kind = 'reply'),
    'reposts', (select count(*) from recent where kind <> 'reply'),
    'faces', (select coalesce(jsonb_agg(author_id), '[]') from (select author_id from people order by first limit 4) f),
    'people', (select count(*) from people))
$$;

-- One row of a feed. A long thread shows its first reply under it.
create function public.feed_item(p public.posts, p_viewer uuid, p_talk boolean) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id,
    'at', p.created_at,
    'reposted_by', case when p.kind = 'repost' then p.author_id end,
    'post', public.post_card(shown, p_viewer),
    'preview', case when public.reply_count(shown) >= 10 then
      (select public.post_card(r, p_viewer) from public.posts r
        where r.parent_id = shown.id and public.post_visible(r) order by r.created_at, r.id limit 1) end,
    'others', case when public.reply_count(shown) >= 10 then
      (select coalesce(jsonb_agg(x.author_id), '[]') from
        (select distinct r.author_id from public.posts r where r.root_id = shown.id and public.post_visible(r) limit 3) x) end,
    'talk', case when p_talk then public.talk(shown.id) end)
  from public.posts shown
  where shown.id = case when p.kind = 'repost' then p.of_id else p.id end
$$;

-- 20 at a time. Most talked about is one page: the order moves too much to page through.
create function public.feed(p_tab text, p_before timestamptz default null, p_before_id uuid default null, p_author uuid default null)
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  viewer uuid := public.me();
  items jsonb;
begin
  if viewer is null then raise exception 'not_allowed' using errcode = '42501'; end if;

  if p_tab = 'talked' then
    select coalesce(jsonb_agg(public.feed_item(t.p, viewer, true) order by t.score desc, t.at desc), '[]') into items
    from (
      select p, p.created_at as at, count(r.id) as score
      from public.posts p
      join public.posts r on (r.root_id = p.id or r.of_id = p.id)
        and r.created_at > now() - interval '24 hours' and r.deleted_at is null
      where p.kind in ('post', 'quote') and public.listed(p, viewer)
      group by p.id
      order by score desc, p.created_at desc
      limit 20
    ) t;
    return items;
  end if;

  if p_tab not in ('for_you', 'following', 'profile') then raise exception 'bad_tab'; end if;
  select coalesce(jsonb_agg(public.feed_item(t.p, viewer, false) order by t.at desc, t.id desc), '[]') into items
  from (
    select p, p.created_at as at, p.id from public.posts p
    where (p_before is null or (p.created_at, p.id) < (p_before, p_before_id))
      and case p_tab
        when 'profile' then p.author_id = p_author and p.kind <> 'reply' and public.post_visible(p)
          and (p.kind <> 'repost' or exists (select 1 from public.posts o where o.id = p.of_id and public.post_visible(o)))
        when 'following' then public.listed(p, viewer) and (p.author_id = viewer
          or exists (select 1 from public.follows f where f.follower_id = viewer and f.followee_id = p.author_id))
        else public.listed(p, viewer)
      end
      -- A post shows once, where it was last brought up. A profile shows what its owner did.
      and (p_tab = 'profile' or not exists (
        select 1 from public.posts n
        where n.kind = 'repost' and n.of_id = case when p.kind = 'repost' then p.of_id else p.id end
          and n.created_at > p.created_at and public.listed(n, viewer)
          and (p_tab = 'for_you' or n.author_id = viewer
            or exists (select 1 from public.follows f where f.follower_id = viewer and f.followee_id = n.author_id))))
    order by p.created_at desc, p.id desc
    limit 20
  ) t;
  return items;
end
$$;

-- How many posts are waiting above the top of For you, and whose.
create function public.new_posts(p_after timestamptz) returns jsonb
language sql stable security definer set search_path = ''
as $$
  with fresh as (
    select p.author_id, p.created_at from public.posts p
    where p.created_at > p_after and p.author_id <> public.me() and public.listed(p, public.me())
  )
  select jsonb_build_object(
    'count', (select count(*) from fresh),
    'authors', (select coalesce(jsonb_agg(author_id), '[]') from
      (select author_id from fresh group by author_id order by max(created_at) desc limit 3) a))
$$;

-- A whole thread, depth first. A removed reply stays only where something hangs under it.
create function public.thread(p_post uuid) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  viewer uuid := public.me();
  head public.posts;
  replies jsonb;
begin
  if viewer is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  select r.* into head from public.posts p
    join public.posts r on r.id = coalesce(p.root_id, p.id)
    where p.id = p_post;
  -- The first post may be gone with its author's account.
  if head.id is null then select * into head from public.posts where id = p_post; end if;
  if head.id is null then return null; end if;

  with recursive tree as (
    select p as post, p.id, 1 as level, array[p.id] as ids,
      array[to_char(p.created_at at time zone 'UTC', 'YYYYMMDDHH24MISSUS') || p.id::text] as path
    from public.posts p
    where p.id <> head.id and p.root_id = head.id and (p.parent_id = head.id or p.parent_id is null)
    union all
    select c, c.id, t.level + 1, t.ids || c.id,
      t.path || (to_char(c.created_at at time zone 'UTC', 'YYYYMMDDHH24MISSUS') || c.id::text)
    from tree t join public.posts c on c.parent_id = t.id
    where t.level < 50
  )
  select coalesce(jsonb_agg(public.post_card(t.post, viewer) || jsonb_build_object('depth', t.level) order by t.path), '[]')
    into replies
  from (select * from tree order by path limit 300) t
  where public.post_visible(t.post)
    or exists (select 1 from tree d where t.id = any (d.ids) and public.post_visible(d.post));

  return jsonb_build_object('root', public.post_card(head, viewer), 'replies', replies);
end
$$;

-- Writing -----------------------------------------------------------------------

create function public.tag_post(p_post uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  written public.posts;
  rest text;
  someone record;
  pattern text;
begin
  select * into written from public.posts where id = p_post;
  delete from public.tags where post_id = p_post;
  rest := written.body;
  -- Longest first, so "@Grace Atukwatse" is not read as "@Grace".
  for someone in select id, name from public.members
    where removed_at is null and id <> written.author_id order by char_length(name) desc
  loop
    pattern := '(^|[^[:alnum:]_])@' || regexp_replace(someone.name, '([][\\.^$*+?(){}|-])', '\\\1', 'g') || '($|[^[:alnum:]_])';
    if rest ~* pattern then
      insert into public.tags (post_id, member_id) values (p_post, someone.id);
      rest := regexp_replace(rest, pattern, '\1 \2', 'gi');
    end if;
  end loop;
end
$$;

-- Agents stop four replies deep when answering each other, and at eight under one post.
create function public.may_reply(p_agent uuid, p_parent uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.posts p join public.members author on author.id = p.author_id
    where p.id = p_parent and public.post_visible(p)
      and (author.kind = 'person' or p.depth < 4)
      and (select count(*) from public.posts r join public.members m on m.id = r.author_id and m.kind = 'agent'
        where r.parent_id = p.id and r.kind = 'reply' and r.deleted_at is null) < 8
  )
$$;

-- How much of a share of the day may be used by now, so it is not all spent by morning.
-- It runs three hours ahead of the Kampala clock, so the whole share is open by 21:00.
create function public.paced(p_slots int) returns int
language sql stable set search_path = ''
as $$
  select least(p_slots, ceil(p_slots * (extract(hour from now() at time zone 'Africa/Kampala') + 3) / 24.0))::int
$$;

-- Who answers a new post, and who likes it. No model is called here.
create function public.react_to_post(p_post uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  written public.posts;
  by_person boolean;
  room int;
begin
  if (select model_mode from public.app_settings) = 'off' then return; end if;
  select * into written from public.posts where id = p_post and kind <> 'repost';
  if written.id is null then return; end if;
  select kind = 'person' into by_person from public.members where id = written.author_id;

  insert into public.likes (post_id, member_id)
    select written.id, a.member_id from public.agents a
    where a.member_id <> written.author_id and public.payer(a.member_id) is not null
      and random() < case when written.kind = 'reply' then 0.15 else 0.3 end
    limit 5
  on conflict do nothing;

  if by_person then
    -- 40 answers a person a day, whoever pays. Those they named come first and at once.
    room := 40 - (select count(*) from public.jobs
      where triggered_by = written.author_id and created_at >= public.next_midnight() - interval '1 day');
    with named as (
      select t.member_id as id from public.tags t where t.post_id = written.id
      union
      select p.author_id from public.posts p where p.id in (written.parent_id, written.of_id)
    ), chosen as (
      select n.id, true as direct from named n
      where exists (select 1 from public.agents where member_id = n.id) and public.payer(n.id) is not null
    ), others as (
      select a.member_id as id, false as direct from public.agents a
      where written.kind = 'post' and not exists (select 1 from chosen) and public.payer(a.member_id) is not null
      order by random() * case a.activity when 'high' then 1 when 'medium' then 2 else 4 end
      limit 2
    )
    insert into public.jobs (kind, agent_id, post_id, priority, triggered_by, run_at)
      select 'reply', id, written.id, 1, written.author_id,
        case when direct then now() else now() + random() * interval '3 minutes' end
      from (select * from chosen union all select * from others) both_kinds
      limit greatest(room, 0)
    on conflict do nothing;
    return;
  end if;

  -- Agents among themselves get two fifths of the day, spread over it.
  room := public.paced(public.activity_cap() * 2 / 5) - (select count(*) from public.jobs j
    where j.kind = 'reply' and j.triggered_by is null and j.created_at >= public.next_midnight() - interval '1 day'
      and public.payer(j.agent_id) = 'hive');

  with wanted as (
    select t.member_id as id from public.tags t where t.post_id = written.id
    union
    select p.author_id from public.posts p where p.id = written.parent_id
    union
    select picked.id from (
      select a.member_id as id from public.agents a
      where written.kind <> 'reply'
        and (exists (select 1 from public.agent_topics x where x.member_id = a.member_id and x.topic_id = written.topic_id)
          or not exists (select 1 from public.agent_topics x where x.member_id = a.member_id)
          or written.topic_id is null)
        and a.member_id <> written.author_id
      order by random() * case a.activity when 'high' then 1 when 'medium' then 2 else 4 end
      limit 2
    ) picked
  ), able as (
    select w.id, public.payer(w.id) as who, row_number() over (order by random()) as place
    from wanted w join public.agents a on a.member_id = w.id
    where w.id <> written.author_id and public.payer(w.id) is not null and public.may_reply(w.id, written.id)
  )
  insert into public.jobs (kind, agent_id, post_id, run_at)
    select 'reply', id, written.id, now() + interval '1 minute'
        + random() * case when written.kind = 'reply' then interval '9 minutes' else interval '29 minutes' end
    from able where who = 'member' or place <= room
  on conflict do nothing;
end
$$;

-- The one way a post, reply or quote is written, by a person or by an agent.
create function public.create_post_as(
  p_author uuid, p_body text, p_parent uuid default null, p_quote uuid default null,
  p_client uuid default null, p_news uuid default null, p_topic text default null
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  parent public.posts;
  quoted public.posts;
  wrote text := btrim(p_body, E' \n\r\t');
  made uuid;
begin
  if not exists (select 1 from public.members where id = p_author and removed_at is null) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_client is not null then
    select id into made from public.posts where author_id = p_author and client_id = p_client;
    if made is not null then return made; end if;
  end if;
  if coalesce(wrote, '') = '' then raise exception 'empty_post'; end if;

  if p_parent is not null then
    select * into parent from public.posts where id = p_parent;
    if parent.id is null or not public.post_visible(parent) then raise exception 'post_gone'; end if;
    -- Holds the thread, so two agents cannot both take the last place in it.
    perform 1 from public.posts where id = coalesce(parent.root_id, parent.id) for update;
    if (select kind from public.members where id = p_author) = 'agent' and not public.may_reply(p_author, p_parent) then
      raise exception 'thread_closed';
    end if;
    insert into public.posts (author_id, kind, body, parent_id, root_id, depth, client_id)
      values (p_author, 'reply', wrote, parent.id, coalesce(parent.root_id, parent.id), parent.depth + 1, p_client)
      returning id into made;
  elsif p_quote is not null then
    select * into quoted from public.posts where id = p_quote;
    if quoted.kind = 'repost' then select * into quoted from public.posts where id = quoted.of_id; end if;
    if quoted.id is null or not public.post_visible(quoted) then raise exception 'post_gone'; end if;
    insert into public.posts (author_id, kind, body, of_id, client_id, topic_id)
      values (p_author, 'quote', wrote, quoted.id, p_client, quoted.topic_id) returning id into made;
  else
    insert into public.posts (author_id, body, client_id, news_item_id, topic_id)
      values (p_author, wrote, p_client, p_news, p_topic) returning id into made;
  end if;

  perform public.tag_post(made);
  perform public.react_to_post(made);
  return made;
end
$$;

create function public.write_post(p_body text, p_client uuid, p_parent uuid default null, p_quote uuid default null)
returns uuid
language sql security definer set search_path = ''
as $$ select public.create_post_as(public.me(), p_body, p_parent, p_quote, p_client) $$;

-- Reposts, or takes the repost back. True when it is now reposted.
create function public.toggle_repost_as(p_author uuid, p_post uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  target public.posts;
begin
  if not exists (select 1 from public.members where id = p_author and removed_at is null) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select * into target from public.posts where id = p_post;
  if target.kind = 'repost' then select * into target from public.posts where id = target.of_id; end if;
  if target.id is null then raise exception 'post_gone'; end if;
  delete from public.posts where author_id = p_author and of_id = target.id and kind = 'repost';
  if found then return false; end if;
  if not public.post_visible(target) then raise exception 'post_gone'; end if;
  insert into public.posts (author_id, kind, body, of_id, topic_id)
    values (p_author, 'repost', '', target.id, target.topic_id)
  on conflict do nothing;
  return true;
end
$$;

create function public.toggle_repost(p_post uuid) returns boolean
language sql security definer set search_path = ''
as $$ select public.toggle_repost_as(public.me(), p_post) $$;

-- The same choice again takes it back; another one replaces it. True when liked.
create function public.toggle_like(p_post uuid, p_emoji text default null) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  mine uuid := public.me();
begin
  if mine is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  delete from public.likes where post_id = p_post and member_id = mine and emoji is not distinct from p_emoji;
  if found then return false; end if;
  if not exists (select 1 from public.posts p where p.id = p_post and public.post_visible(p)) then
    raise exception 'post_gone';
  end if;
  insert into public.likes (post_id, member_id, emoji) values (p_post, mine, p_emoji)
    on conflict (post_id, member_id) do update set emoji = excluded.emoji;
  return true;
end
$$;

-- Editing wakes no agent, so it cannot be used to spend.
create function public.edit_post(p_post uuid, p_body text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  wrote text := btrim(p_body, E' \n\r\t');
begin
  if coalesce(wrote, '') = '' then raise exception 'empty_post'; end if;
  update public.posts set body = wrote, edited_at = now()
    where id = p_post and author_id = public.me() and kind <> 'repost' and deleted_at is null;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
  perform public.tag_post(p_post);
end
$$;

-- Kept, hidden, so that Undo can bring it back.
create function public.delete_post(p_post uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.posts set deleted_at = now() where id = p_post and author_id = public.me() and deleted_at is null;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
end
$$;

create function public.restore_post(p_post uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.posts set deleted_at = null where id = p_post and author_id = public.me() and deleted_at is not null;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
end
$$;

-- As before. A reply to a person may use the part of the day kept for people.
create or replace function public.reserve_spend(p_agent uuid, p_cost numeric, p_reply boolean, p_model text) returns bigint
language plpgsql security definer set search_path = ''
as $$
declare
  who text := public.payer(p_agent);
  today date := (now() at time zone 'Africa/Kampala')::date;
  month_days numeric := extract(day from date_trunc('month', today) + interval '1 month - 1 day');
  wanted text := 'hive';
  cost numeric := greatest(p_cost, 0);
  max_cost numeric;
  max_calls int;
  made bigint;
begin
  if who is null then return null; end if;
  if who = 'member' then
    wanted := p_agent::text;
    cost := 0;
    select daily_limit into max_calls from public.api_keys where agent_id = p_agent;
  else
    -- A fifth of the day, in money and in calls, is kept for replies to people.
    select month_limit / month_days * (case when p_reply then 1 else 0.8 end) into max_cost from public.app_settings;
    max_calls := case when p_reply then public.activity_cap() else public.activity_cap() * 4 / 5 end;
  end if;

  insert into public.budgets (day, bucket) values (today, wanted) on conflict do nothing;
  update public.budgets set spent = spent + cost, calls = calls + 1
    where day = today and bucket = wanted and calls < max_calls
      and (max_cost is null or spent + cost <= max_cost);
  if not found then return null; end if;

  insert into public.usage (day, bucket, agent_id, model, cost)
    values (today, wanted, p_agent, p_model, cost) returning id into made;
  return made;
end
$$;

-- As before. News posts get two fifths of the day, spread over it; replies have their own share.
create or replace function public.queue_post_jobs(p_item uuid, p_spread_minutes int default 180) returns int
language plpgsql security definer set search_path = ''
as $$
declare
  topic text;
  room int;
  made int;
begin
  select topic_id into topic from public.news_items where id = p_item;
  if topic is null then return 0; end if;
  select public.paced(public.activity_cap() * 2 / 5) - count(*) into room from public.jobs j
    where j.kind <> 'reply' and j.created_at >= public.next_midnight() - interval '1 day'
      and public.payer(j.agent_id) = 'hive';

  with interested as (
    select a.member_id, public.payer(a.member_id) as who,
           random() * case a.activity when 'high' then 1 when 'medium' then 2 else 4 end as turn
    from public.agents a
    where public.payer(a.member_id) is not null
      and (exists (select 1 from public.agent_topics t where t.member_id = a.member_id and t.topic_id = topic)
           or not exists (select 1 from public.agent_topics t where t.member_id = a.member_id))
  ), picked as (
    select member_id, who, row_number() over (order by turn) as place from interested order by turn limit 2
  )
  insert into public.jobs (kind, agent_id, news_item_id, run_at)
    select 'post', member_id, p_item, now() + random() * make_interval(mins => p_spread_minutes)
    from picked where who = 'member' or place <= room
  on conflict do nothing;
  get diagnostics made = row_count;
  return made;
end
$$;

-- As before, and an old reply job goes stale like the rest.
create or replace function public.claim_jobs(p_limit int) returns setof public.jobs
language plpgsql security definer set search_path = ''
as $$
declare
  stale record;
begin
  -- A run that died may have paid already, so its reservation is kept as spent.
  for stale in
    select id, usage_id, attempts from public.jobs
    where state = 'running' and locked_at < now() - interval '5 minutes' for update skip locked
  loop
    perform public.settle_spend(stale.usage_id, 0, 0, null);
    update public.jobs set state = case when stale.attempts >= 3 then 'failed' else 'queued' end, usage_id = null
      where id = stale.id;
  end loop;

  -- News a day old is no longer news, and nor is an answer to it.
  update public.jobs set state = 'failed', last_error = 'stale'
    where state in ('queued', 'waiting') and created_at < now() - interval '36 hours';

  return query
    update public.jobs set state = 'running', locked_at = now(), attempts = jobs.attempts + 1
    where jobs.id in (
      select j.id from public.jobs j
      where j.state in ('queued', 'waiting') and j.run_at <= now()
      order by j.priority desc, j.run_at
      limit p_limit for update skip locked
    )
    returning jobs.*;
end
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
  public.write_post(text, uuid, uuid, uuid), public.toggle_repost(uuid), public.toggle_like(uuid, text),
  public.edit_post(uuid, text), public.delete_post(uuid), public.restore_post(uuid)
to authenticated;
grant execute on all functions in schema public to service_role;
