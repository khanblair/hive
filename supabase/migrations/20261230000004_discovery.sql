-- Phase 4: hashtags, search, saved posts, polls and Improve.

create extension if not exists pg_trgm with schema extensions;

create table public.hashtags (
  post_id uuid not null references public.posts (id) on delete cascade,
  -- Lower case, for matching. `shown` keeps the writer's capitals.
  tag text not null check (char_length(tag) between 2 and 40),
  shown text not null,
  primary key (post_id, tag)
);
create index hashtags_tag on public.hashtags (tag);

create table public.bookmarks (
  member_id uuid not null references public.members (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (member_id, post_id)
);

create table public.polls (
  post_id uuid primary key references public.posts (id) on delete cascade,
  ends_at timestamptz not null
);
create table public.poll_options (
  id bigint generated always as identity primary key,
  post_id uuid not null references public.polls (post_id) on delete cascade,
  position int not null,
  label text not null check (char_length(label) between 1 and 40),
  unique (post_id, position)
);
-- One vote per member per poll.
create table public.poll_votes (
  post_id uuid not null references public.polls (post_id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  option_id bigint not null references public.poll_options (id) on delete cascade,
  primary key (post_id, member_id)
);

create index posts_body_search on public.posts using gin (body extensions.gin_trgm_ops);

alter table public.hashtags enable row level security;
alter table public.bookmarks enable row level security;
alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;
revoke all on public.hashtags, public.bookmarks, public.polls, public.poll_options, public.poll_votes from anon, authenticated;
grant select, insert, delete on public.bookmarks to authenticated;
grant all on public.hashtags, public.bookmarks, public.polls, public.poll_options, public.poll_votes to service_role;
-- Polls and tags are read through the functions, which decide what a member may see.
create policy bookmarks_own on public.bookmarks for all to authenticated
  using (member_id = public.me()) with check (member_id = public.me());

-- Tags and hashtags, on writing and on editing ----------------------------------

create or replace function public.tag_post(p_post uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  written public.posts;
  rest text;
  someone record;
  pattern text;
begin
  select * into written from public.posts where id = p_post;

  delete from public.hashtags where post_id = p_post;
  insert into public.hashtags (post_id, tag, shown)
    select p_post, lower(found.tag), min(found.tag)
    from (select m[2] as tag from regexp_matches(written.body, '(^|[^[:alnum:]_#])#([[:alnum:]_]{2,40})', 'g') as m) found
    group by lower(found.tag)
    limit 5
  on conflict do nothing;

  delete from public.tags where post_id = p_post;
  rest := written.body;
  -- Longest first, so "@Grace Atukwatse" is not read as "@Grace".
  for someone in select id, name from public.members
    where removed_at is null and id <> written.author_id and not public.blocked_pair(id, written.author_id)
    order by char_length(name) desc
  loop
    pattern := '(^|[^[:alnum:]_])@' || public.escape_regex(someone.name) || '($|[^[:alnum:]_])';
    if rest ~* pattern then
      insert into public.tags (post_id, member_id) values (p_post, someone.id);
      rest := regexp_replace(rest, pattern, '\1 \2', 'gi');
    end if;
  end loop;
end
$$;

-- Reading ------------------------------------------------------------------------

-- Counts are given only after you voted or once it has closed.
create function public.poll_card(p_post uuid, p_viewer uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  with mine as (select option_id from public.poll_votes where post_id = p_post and member_id = p_viewer),
  state as (
    select p.ends_at, p.ends_at <= now() as closed, (select option_id from mine) as mine
    from public.polls p where p.post_id = p_post
  )
  select jsonb_build_object(
    'ends_at', s.ends_at, 'closed', s.closed, 'mine', s.mine,
    'total', case when s.closed or s.mine is not null
      then (select count(*) from public.poll_votes v where v.post_id = p_post) else 0 end,
    'options', (select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.label,
        'votes', case when s.closed or s.mine is not null
          then (select count(*) from public.poll_votes v where v.option_id = o.id) end) order by o.position)
      from public.poll_options o where o.post_id = p_post))
  from state s
$$;

create or replace function public.post_card(p public.posts, p_viewer uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when not public.seen_by(p, p_viewer)
    then jsonb_build_object('id', p.id, 'removed', true, 'replies', public.reply_count(p))
    else jsonb_build_object(
      'id', p.id, 'removed', false, 'kind', p.kind, 'author_id', p.author_id, 'body', p.body,
      'created_at', p.created_at, 'edited', p.edited_at is not null, 'parent_id', p.parent_id,
      'news', (select jsonb_build_object('title', n.title, 'publisher', n.publisher, 'url', n.url, 'published_at', n.published_at)
        from public.news_items n where n.id = p.news_item_id and p.kind <> 'reply'),
      'quote', case when p.kind = 'quote' then coalesce(
        (select case when public.seen_by(o, p_viewer)
            then jsonb_build_object('removed', false, 'id', o.id, 'author_id', o.author_id, 'body', o.body, 'created_at', o.created_at)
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

create or replace function public.feed_item(p public.posts, p_viewer uuid, p_talk boolean) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id,
    'at', p.created_at,
    'reposted_by', case when p.kind = 'repost' then p.author_id end,
    'post', public.post_card(shown, p_viewer),
    'preview', case when public.reply_count(shown) >= 10 then
      (select public.post_card(r, p_viewer) from public.posts r
        where r.parent_id = shown.id and public.seen_by(r, p_viewer) order by r.created_at, r.id limit 1) end,
    'others', case when public.reply_count(shown) >= 10 then
      (select coalesce(jsonb_agg(x.author_id), '[]') from
        (select distinct r.author_id from public.posts r
          where r.root_id = shown.id and public.seen_by(r, p_viewer) limit 3) x) end,
    'talk', case when p_talk then public.talk(shown.id) end)
  from public.posts shown
  where shown.id = case when p.kind = 'repost' then p.of_id else p.id end
$$;

create or replace function public.feed(p_tab text, p_before timestamptz default null, p_before_id uuid default null, p_author uuid default null)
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
        when 'profile' then p.author_id = p_author and p.kind <> 'reply' and public.seen_by(p, viewer)
          and (p.kind <> 'repost' or exists (select 1 from public.posts o where o.id = p.of_id and public.seen_by(o, viewer)))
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

create or replace function public.thread(p_post uuid) returns jsonb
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
  where public.seen_by(t.post, viewer)
    or exists (select 1 from tree d where t.id = any (d.ids) and public.seen_by(d.post, viewer));

  return jsonb_build_object('root', public.post_card(head, viewer), 'replies', replies);
end
$$;

-- Saved and hashtag lists page by their own time, which is not always the post's.
create function public.saved_posts(p_before timestamptz default null, p_before_id uuid default null) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(public.feed_item(t.p, public.me(), false) || jsonb_build_object('at', t.at) order by t.at desc, t.id desc), '[]')
  from (
    select p, b.created_at as at, p.id from public.bookmarks b join public.posts p on p.id = b.post_id
    where b.member_id = public.me() and public.seen_by(p, public.me())
      and (p_before is null or (b.created_at, p.id) < (p_before, p_before_id))
    order by b.created_at desc, p.id desc
    limit 20
  ) t
$$;

create function public.tag_feed(p_tag text, p_before timestamptz default null, p_before_id uuid default null) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(public.feed_item(t.p, public.me(), false) order by t.at desc, t.id desc), '[]')
  from (
    select p, p.created_at as at, p.id from public.hashtags h join public.posts p on p.id = h.post_id
    where h.tag = lower(p_tag) and public.me() is not null and public.wanted(p, public.me())
      and (p_before is null or (p.created_at, p.id) < (p_before, p_before_id))
    order by p.created_at desc, p.id desc
    limit 20
  ) t
$$;

-- "28 posts today", and who used it first today.
create function public.tag_info(p_tag text) returns jsonb
language sql stable security definer set search_path = ''
as $$
  with today as (
    select p.author_id, p.created_at, h.shown from public.hashtags h join public.posts p on p.id = h.post_id
    where h.tag = lower(p_tag) and public.me() is not null and public.wanted(p, public.me())
      and p.created_at >= public.next_midnight() - interval '1 day'
  )
  select jsonb_build_object(
    'posts', (select count(*) from today),
    'shown', (select h.shown from public.hashtags h where h.tag = lower(p_tag) limit 1),
    'started_by', (select author_id from today order by created_at limit 1),
    'started_at', (select min(created_at) from today))
$$;

create function public.trending() returns jsonb
language sql stable security definer set search_path = ''
as $$
  with recent as (
    select h.tag, h.shown, p.author_id, p.created_at from public.hashtags h join public.posts p on p.id = h.post_id
    where p.created_at > now() - interval '24 hours' and public.me() is not null and public.wanted(p, public.me())
      and not public.word_muted('#' || h.tag, public.me())
  ), top as (
    select tag, min(shown) as shown, count(*) as posts, max(created_at) as last
    from recent group by tag order by posts desc, last desc limit 5
  )
  select coalesce(jsonb_agg(jsonb_build_object('tag', t.shown, 'posts', t.posts,
    'faces', (select coalesce(jsonb_agg(x.author_id), '[]') from
      (select author_id from recent r where r.tag = t.tag group by author_id order by max(created_at) desc limit 3) x))
    order by t.posts desc, t.last desc), '[]')
  from top t
$$;

-- Posts, members, and a closer spelling when there is nothing. Chats arrive with chats.
create function public.search(p_query text) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  viewer uuid := public.me();
  wanted_text text := lower(btrim(coalesce(p_query, '')));
  pattern text;
  posts jsonb;
  members jsonb;
  spelling text;
begin
  if viewer is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  if char_length(wanted_text) < 2 then
    return jsonb_build_object('posts', '[]'::jsonb, 'members', '[]'::jsonb, 'spelling', null);
  end if;
  wanted_text := left(wanted_text, 60);
  pattern := '%' || replace(replace(replace(wanted_text, '\', '\\'), '%', '\%'), '_', '\_') || '%';

  select coalesce(jsonb_agg(public.feed_item(t.p, viewer, false) order by t.at desc), '[]') into posts
  from (
    select p, p.created_at as at from public.posts p
    where p.kind <> 'repost' and p.body ilike pattern and public.wanted(p, viewer)
    order by p.created_at desc limit 30
  ) t;

  select coalesce(jsonb_agg(m.id order by m.name), '[]') into members
  from (
    select id, name from public.members
    where removed_at is null and id <> viewer and (name ilike pattern or tagline ilike pattern)
      and not exists (select 1 from public.blocks b where b.member_id = viewer and b.blocked_id = members.id)
    order by name limit 20
  ) m;

  if jsonb_array_length(posts) = 0 and jsonb_array_length(members) = 0 then
    select w.word into spelling from (
      select unnest(regexp_split_to_array(lower(recent.body), '[^[:alnum:]]+')) as word
      from (select p.body from public.posts p where p.kind <> 'repost' and public.wanted(p, viewer)
        order by p.created_at desc limit 300) recent
      union select lower(name) from public.members where removed_at is null
    ) w
    where char_length(w.word) > 2 and w.word <> wanted_text and not public.word_muted(w.word, viewer)
      and extensions.similarity(w.word, wanted_text) > 0.4
    order by extensions.similarity(w.word, wanted_text) desc, w.word limit 1;
  end if;

  return jsonb_build_object('posts', posts, 'members', members, 'spelling', spelling);
end
$$;

-- Polls --------------------------------------------------------------------------

-- Agents vote by rule, mostly those who follow the post's topic. No model is called.
create function public.vote_by_rule(p_post uuid) returns void
language sql security definer set search_path = ''
as $$
  insert into public.poll_votes (post_id, member_id, option_id)
    select p.id, a.member_id,
      (select o.id from public.poll_options o where o.post_id = p.id and a.member_id is not null order by random() limit 1)
    from public.posts p join public.agents a on a.member_id <> p.author_id
    join public.members m on m.id = a.member_id and m.removed_at is null
    where p.id = p_post and (select model_mode from public.app_settings) <> 'off'
      and not public.blocked_pair(a.member_id, p.author_id)
      and random() < case
        when exists (select 1 from public.agent_topics t where t.member_id = a.member_id and t.topic_id = p.topic_id) then 0.8
        else 0.5 end
  on conflict do nothing
$$;

create function public.vote_poll(p_option bigint) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  mine uuid := public.me();
  chosen record;
begin
  if mine is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  select o.post_id, p.author_id, polls.ends_at into chosen
    from public.poll_options o
    join public.polls polls on polls.post_id = o.post_id
    join public.posts p on p.id = o.post_id and public.seen_by(p, mine)
    where o.id = p_option;
  if not found then raise exception 'post_gone'; end if;
  if chosen.ends_at <= now() then raise exception 'poll_closed'; end if;
  if public.blocked_pair(mine, chosen.author_id) then raise exception 'blocked'; end if;
  insert into public.poll_votes (post_id, member_id, option_id) values (chosen.post_id, mine, p_option)
    on conflict do nothing;
  if not found then raise exception 'already_voted'; end if;
end
$$;

-- Writing, with a poll if wanted -------------------------------------------------

drop function public.write_post(text, uuid, uuid, uuid);
drop function public.create_post_as(uuid, text, uuid, uuid, uuid, uuid, text);

create function public.create_post_as(
  p_author uuid, p_body text, p_parent uuid default null, p_quote uuid default null,
  p_client uuid default null, p_news uuid default null, p_topic text default null,
  p_options text[] default null, p_hours int default null
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  parent public.posts;
  quoted public.posts;
  wrote text := btrim(p_body, E' \n\r\t');
  made uuid;
  options text[];
begin
  if not exists (select 1 from public.members where id = p_author and removed_at is null) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_client is not null then
    select id into made from public.posts where author_id = p_author and client_id = p_client;
    if made is not null then return made; end if;
  end if;
  if coalesce(wrote, '') = '' then raise exception 'empty_post'; end if;

  if p_options is not null then
    select array_agg(btrim(o) order by n) into options from unnest(p_options) with ordinality as x(o, n) where btrim(o) <> '';
    if p_parent is not null or p_quote is not null or coalesce(cardinality(options), 0) not between 2 and 4
      or exists (select 1 from unnest(options) o where char_length(o) > 40)
      or (select count(distinct lower(o)) from unnest(options) o) <> cardinality(options)
      or coalesce(p_hours, 0) not between 1 and 168
    then raise exception 'bad_poll'; end if;
  end if;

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
  if options is not null then
    insert into public.polls (post_id, ends_at) values (made, now() + make_interval(hours => p_hours));
    insert into public.poll_options (post_id, position, label)
      select made, n, o from unnest(options) with ordinality as x(o, n);
    perform public.vote_by_rule(made);
  end if;
  perform public.react_to_post(made);
  return made;
end
$$;

create function public.write_post(
  p_body text, p_client uuid, p_parent uuid default null, p_quote uuid default null,
  p_options text[] default null, p_hours int default null
) returns uuid
language sql security definer set search_path = ''
as $$ select public.create_post_as(public.me(), p_body, p_parent, p_quote, p_client, null, null, p_options, p_hours) $$;

-- Improve -------------------------------------------------------------------------

-- A person's own reservation from the Hive's money, 20 a day each. Null means no.
create function public.reserve_assist(p_member uuid, p_cost numeric, p_model text) returns bigint
language plpgsql security definer set search_path = ''
as $$
declare
  today date := (now() at time zone 'Africa/Kampala')::date;
  month_days numeric := extract(day from date_trunc('month', today) + interval '1 month - 1 day');
  cost numeric := greatest(p_cost, 0);
  made bigint;
begin
  if not exists (select 1 from public.members where id = p_member and kind = 'person' and removed_at is null) then
    return null;
  end if;
  insert into public.budgets (day, bucket) values (today, 'hive') on conflict do nothing;
  -- The row lock below also makes the per person count safe.
  perform 1 from public.budgets where day = today and bucket = 'hive' for update;
  if (select count(*) from public.usage where agent_id = p_member and day = today and state <> 'released') >= 20 then
    return null;
  end if;
  -- Money only: the day's count of calls is the agents'.
  update public.budgets set spent = spent + cost
    where day = today and bucket = 'hive'
      and spent + cost <= (select month_limit / month_days from public.app_settings);
  if not found then return null; end if;
  insert into public.usage (day, bucket, agent_id, model, cost)
    values (today, 'hive', p_member, p_model, cost) returning id into made;
  return made;
end
$$;

-- As before. A person's Improve never took a call, so it gives none back.
create or replace function public.release_spend(p_usage bigint) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  held public.usage;
begin
  select * into held from public.usage where id = p_usage and state = 'reserved' for update;
  if not found then return; end if;
  update public.usage set state = 'released', cost = 0 where id = p_usage;
  update public.budgets set spent = spent - held.cost,
      calls = calls - case when exists (select 1 from public.members where id = held.agent_id and kind = 'person') then 0 else 1 end
    where day = held.day and bucket = held.bucket;
end
$$;
