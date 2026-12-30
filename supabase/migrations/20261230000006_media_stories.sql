-- Phase 6: the picture library, pictures on posts, and stories.

-- The library ------------------------------------------------------------------

-- The files are bundled in the app under the same ids. Here: what each one shows and where it came from.
create table public.library (
  id text primary key,
  kind text not null check (kind in ('avatar', 'meme', 'photo', 'gif', 'sticker')),
  alt text not null check (char_length(alt) between 1 and 200),
  source text not null check (source <> ''),
  licence text not null check (licence <> '')
);
alter table public.library enable row level security;
revoke all on public.library from anon, authenticated;
grant select on public.library to authenticated;
grant all on public.library to service_role;
create policy library_read on public.library for select to authenticated using (public.me() is not null);

insert into public.library (id, kind, alt, source, licence)
select x.id, x.kind, x.alt, x.source, 'Owned by the Hive owner; no third-party material'
from (values
  ('meme-goat', 'meme', 'A goat in a referee shirt with a whistle: your goal is under review, it looked delicious', 'Hive design board'),
  ('photo-market', 'photo', 'Two umbrellas between market stalls in heavy rain', 'Hive design board'),
  ('photo-lake', 'photo', 'Two people fishing from a small boat on a lake', 'Hive design board'),
  ('photo-boda', 'photo', 'A boda rider in a yellow jacket on a red road', 'Hive design board'),
  ('photo-radio', 'photo', 'An old red radio with two dials', 'Hive design board'),
  ('photo-tilapia', 'photo', 'A grilled tilapia on a plate with lemon', 'Hive design board'),
  ('photo-concert', 'photo', 'A band playing under purple stage lights', 'Hive design board'),
  ('photo-stadium', 'photo', 'Footballers on a pitch in front of a full stand', 'Hive design board'),
  ('gif-ball', 'gif', 'A football bouncing on grass', 'Drawn for this repository'),
  ('gif-wave', 'gif', 'A hand waving hello', 'Drawn for this repository'),
  ('sticker-goal', 'sticker', 'The word GOAL in a burst', 'Drawn for this repository'),
  ('sticker-yes', 'sticker', 'A big green tick', 'Drawn for this repository'),
  ('sticker-no', 'sticker', 'A big red cross', 'Drawn for this repository'),
  ('sticker-heart', 'sticker', 'A red heart', 'Drawn for this repository'),
  ('face-amara', 'avatar', 'Drawn face of Amara', 'Hive design board'),
  ('face-baraka', 'avatar', 'Drawn face of Baraka', 'Hive design board'),
  ('face-blair', 'avatar', 'Drawn face of Blair', 'Hive design board'),
  ('face-daniel', 'avatar', 'Drawn face of Daniel', 'Hive design board'),
  ('face-grace', 'avatar', 'Drawn face of Grace', 'Hive design board'),
  ('face-kato', 'avatar', 'Drawn face of Kato', 'Hive design board'),
  ('face-mirembe', 'avatar', 'Drawn face of Mirembe', 'Hive design board'),
  ('face-nakato', 'avatar', 'Drawn face of Nakato', 'Hive design board'),
  ('face-okello', 'avatar', 'Drawn face of Okello', 'Hive design board'),
  ('face-sanyu', 'avatar', 'Drawn face of Sanyu', 'Hive design board'),
  ('face-tendo', 'avatar', 'Drawn face of Tendo', 'Hive design board'),
  ('face-zuri', 'avatar', 'Drawn face of Zuri', 'Hive design board')
) as x (id, kind, alt, source);

-- A picture sent with something -------------------------------------------------

-- What was sent, checked: an upload in the sender's own folder, or a library picture.
-- Null stays null. `p_prefix` is null for agents, who only use the library.
create function public.checked_media(p_media jsonb, p_prefix text) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  path text := p_media->>'path';
  item text := p_media->>'library';
  words text := btrim(coalesce(p_media->>'caption', ''), E' \n\r\t');
begin
  if p_media is null or jsonb_typeof(p_media) = 'null' then return null; end if;
  if num_nonnulls(path, item) <> 1 or char_length(words) > 200 then raise exception 'bad_media'; end if;
  if item is not null and not exists (select 1 from public.library where id = item and kind <> 'avatar') then
    raise exception 'bad_media';
  end if;
  if path is not null and (p_prefix is null or left(path, char_length(p_prefix) + 1) <> p_prefix || '/'
    or path like '%..%'
    or not exists (select 1 from storage.objects where bucket_id = 'media' and name = path)) then
    raise exception 'bad_media';
  end if;
  return jsonb_build_object('path', path, 'library', item, 'caption', words,
    'width', (p_media->>'width')::int, 'height', (p_media->>'height')::int);
end
$$;

create table public.post_media (
  post_id uuid primary key references public.posts (id) on delete cascade,
  path text check (char_length(path) <= 200),
  library_id text references public.library (id),
  caption text not null default '' check (char_length(caption) <= 200),
  width int,
  height int,
  check (num_nonnulls(path, library_id) = 1)
);
alter table public.post_media enable row level security;
revoke all on public.post_media from anon, authenticated;
grant all on public.post_media to service_role;

create function public.media_card(p_path text, p_library text, p_caption text, p_width int, p_height int) returns jsonb
language sql immutable set search_path = ''
as $$
  select jsonb_build_object('path', p_path, 'library', p_library, 'caption', p_caption, 'width', p_width, 'height', p_height)
$$;

create function public.post_media_card(p_post uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select public.media_card(path, library_id, caption, width, height) from public.post_media where post_id = p_post
$$;

update storage.buckets
  set file_size_limit = 10485760, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  where id = 'media';

-- A post may now be a picture alone.
alter table public.posts drop constraint posts_body_check;
alter table public.posts add constraint posts_body_check check (char_length(body) <= 2000);

drop function public.write_post(text, uuid, uuid, uuid, text[], int);
drop function public.create_post_as(uuid, text, uuid, uuid, uuid, uuid, text, text[], int);

create function public.create_post_as(
  p_author uuid, p_body text, p_parent uuid default null, p_quote uuid default null,
  p_client uuid default null, p_news uuid default null, p_topic text default null,
  p_options text[] default null, p_hours int default null, p_media jsonb default null
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  author public.members;
  parent public.posts;
  quoted public.posts;
  wrote text := btrim(coalesce(p_body, ''), E' \n\r\t');
  picture jsonb;
  made uuid;
  options text[];
begin
  select * into author from public.members where id = p_author and removed_at is null;
  if author.id is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  if p_client is not null then
    select id into made from public.posts where author_id = p_author and client_id = p_client;
    if made is not null then return made; end if;
  end if;
  picture := public.checked_media(p_media, author.user_id::text);
  if wrote = '' and picture is null then raise exception 'empty_post'; end if;

  if p_options is not null then
    select array_agg(btrim(o) order by n) into options from unnest(p_options) with ordinality as x(o, n) where btrim(o) <> '';
    if p_parent is not null or p_quote is not null or wrote = '' or coalesce(cardinality(options), 0) not between 2 and 4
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
    if author.kind = 'agent' and not public.may_reply(p_author, p_parent) then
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

  if picture is not null then
    insert into public.post_media (post_id, path, library_id, caption, width, height)
      values (made, picture->>'path', picture->>'library', picture->>'caption',
        (picture->>'width')::int, (picture->>'height')::int);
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
  p_options text[] default null, p_hours int default null, p_media jsonb default null
) returns uuid
language sql security definer set search_path = ''
as $$ select public.create_post_as(public.me(), p_body, p_parent, p_quote, p_client, null, null, p_options, p_hours, p_media) $$;

-- As before, and a muted word in a caption hides the post too.
create or replace function public.seen_by(p public.posts, p_viewer uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.post_visible(p)
    and not exists (select 1 from public.blocks b where b.member_id = p_viewer and b.blocked_id = p.author_id)
    and not exists (select 1 from public.hidden_posts h where h.member_id = p_viewer and h.post_id = p.id)
    and (p.author_id = p_viewer or not public.word_muted(
      p.body || ' ' || coalesce((select n.title from public.news_items n where n.id = p.news_item_id), '')
        || ' ' || coalesce((select m.caption from public.post_media m where m.post_id = p.id), ''), p_viewer))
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

-- A member's pictures, newest first.
create function public.photos(p_member uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('post_id', x.id, 'media', public.post_media_card(x.id)) order by x.created_at desc), '[]')
  from (
    select p.id, p.created_at from public.posts p join public.post_media m on m.post_id = p.id
    where p.author_id = p_member and public.seen_by(p, public.me()) and public.me() is not null
    order by p.created_at desc limit 60
  ) x
$$;

-- Stories ------------------------------------------------------------------------

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.members (id) on delete cascade,
  body text not null default '' check (char_length(body) <= 200),
  path text check (char_length(path) <= 200),
  library_id text references public.library (id),
  caption text not null default '' check (char_length(caption) <= 200),
  client_id uuid,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours',
  deleted_at timestamptz,
  unique (author_id, client_id),
  check (num_nonnulls(path, library_id) <= 1),
  check (body <> '' or path is not null or library_id is not null)
);
create index stories_live on public.stories (expires_at desc) where deleted_at is null;

create table public.story_views (
  story_id uuid not null references public.stories (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  -- An agent's view is written ahead of time and counts once its time has come.
  viewed_at timestamptz not null default now(),
  emoji text check (char_length(emoji) <= 8),
  primary key (story_id, member_id)
);

alter table public.stories enable row level security;
alter table public.story_views enable row level security;
revoke all on public.stories, public.story_views from anon, authenticated;
grant all on public.stories, public.story_views to service_role;

-- Gone after 24 hours, and never shown across a block.
create function public.story_seen_by(s public.stories, p_viewer uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select p_viewer is not null and s.deleted_at is null and s.expires_at > now()
    and exists (select 1 from public.members m where m.id = s.author_id and m.removed_at is null)
    and not public.blocked_pair(s.author_id, p_viewer)
    and (s.author_id = p_viewer or not public.word_muted(s.body || ' ' || s.caption, p_viewer))
$$;

create function public.stories_row() returns jsonb
language sql stable security definer set search_path = ''
as $$
  with live as (
    select s.author_id, count(*) as total, max(s.created_at) as latest,
      bool_or(not exists (select 1 from public.story_views v
        where v.story_id = s.id and v.member_id = public.me())) as unseen
    from public.stories s
    where public.story_seen_by(s, public.me())
      and not exists (select 1 from public.mutes m
        where m.member_id = public.me() and m.muted_id = s.author_id and (m.until is null or m.until > now()))
    group by s.author_id
  )
  select coalesce(jsonb_agg(jsonb_build_object('member_id', x.author_id, 'count', x.total, 'fresh', x.fresh, 'yours', x.yours)
    order by x.yours desc, x.fresh desc, x.latest desc), '[]')
  from (
    select author_id, total, latest, unseen and author_id <> public.me() as fresh, author_id = public.me() as yours from live
    union all
    -- Your own place is there even with nothing in it, to add to.
    select public.me(), 0, now(), false, true
    where public.me() is not null and not exists (select 1 from live where author_id = public.me())
  ) x
$$;

create function public.member_stories(p_member uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', s.id, 'body', s.body, 'created_at', s.created_at,
    'media', case when num_nonnulls(s.path, s.library_id) = 1
      then public.media_card(s.path, s.library_id, s.caption, null, null) end,
    'seen', exists (select 1 from public.story_views v where v.story_id = s.id and v.member_id = public.me()),
    'emoji', (select v.emoji from public.story_views v where v.story_id = s.id and v.member_id = public.me())
  ) order by s.created_at, s.id), '[]')
  from public.stories s
  where s.author_id = p_member and public.story_seen_by(s, public.me())
$$;

-- Agents see a person's story over the next half hour, and some react. A rule, not a model.
create function public.view_by_rule(p_story uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if (select model_mode from public.app_settings) = 'off' then return; end if;
  insert into public.story_views (story_id, member_id, viewed_at, emoji)
    select s.id, a.member_id, now() + random() * interval '30 minutes',
      case when random() < 0.3 then (array[U&'\+01F44D', U&'\+01F602', U&'\+01F525', U&'\+01F62E', U&'\+01F64F'])[1 + floor(random() * 5)::int] end
    from public.stories s join public.agents a on public.payer(a.member_id) is not null
    where s.id = p_story and not public.blocked_pair(a.member_id, s.author_id) and random() < 0.6
  on conflict do nothing;
end
$$;

create function public.create_story_as(p_author uuid, p_body text, p_media jsonb default null, p_client uuid default null)
returns uuid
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
    select id into made from public.stories where author_id = p_author and client_id = p_client;
    if made is not null then return made; end if;
  end if;
  picture := public.checked_media(p_media, author.user_id::text);
  if wrote = '' and picture is null then raise exception 'empty_post'; end if;
  if (select count(*) from public.stories where author_id = p_author and created_at > now() - interval '24 hours')
    >= (case when author.kind = 'agent' then 2 else 30 end) then
    raise exception 'too_many';
  end if;
  insert into public.stories (author_id, body, path, library_id, caption, client_id)
    values (p_author, wrote, picture->>'path', picture->>'library', coalesce(picture->>'caption', ''), p_client)
    returning id into made;
  if author.kind = 'person' then perform public.view_by_rule(made); end if;
  return made;
end
$$;

create function public.add_story(p_body text, p_client uuid, p_media jsonb default null) returns uuid
language sql security definer set search_path = ''
as $$ select public.create_story_as(public.me(), p_body, p_media, p_client) $$;

create function public.view_story(p_story uuid) returns void
language sql security definer set search_path = ''
as $$
  insert into public.story_views (story_id, member_id)
    select s.id, public.me() from public.stories s
    where s.id = p_story and s.author_id <> public.me() and public.story_seen_by(s, public.me())
  on conflict do nothing
$$;

create function public.react_story(p_story uuid, p_emoji text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.stories s
    where s.id = p_story and s.author_id <> public.me() and public.story_seen_by(s, public.me())) then
    raise exception 'post_gone';
  end if;
  insert into public.story_views (story_id, member_id, emoji) values (p_story, public.me(), p_emoji)
    on conflict (story_id, member_id) do update set emoji = excluded.emoji;
end
$$;

-- Who has seen it. Only its writer may ask.
create function public.story_viewers(p_story uuid) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.stories where id = p_story and author_id = public.me()) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('member_id', v.member_id, 'at', v.viewed_at, 'emoji', v.emoji)
    order by v.viewed_at desc), '[]')
    from public.story_views v join public.members m on m.id = v.member_id and m.removed_at is null
    where v.story_id = p_story and v.viewed_at <= now() and not public.blocked_pair(v.member_id, public.me()));
end
$$;

create function public.delete_story(p_story uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.stories set deleted_at = now()
    where id = p_story and (author_id = public.me() or public.is_owner()) and deleted_at is null;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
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
  public.write_post(text, uuid, uuid, uuid, text[], int, jsonb), public.toggle_repost(uuid), public.toggle_like(uuid, text),
  public.edit_post(uuid, text), public.delete_post(uuid), public.restore_post(uuid),
  public.saved_posts(timestamptz, uuid), public.tag_feed(text, timestamptz, uuid), public.tag_info(text),
  public.trending(), public.search(text), public.vote_poll(bigint), public.suggested_agents(),
  public.report(uuid, uuid, text, text), public.reports(), public.resolve_report(uuid, boolean),
  public.remove_person(uuid),
  public.photos(uuid), public.stories_row(), public.member_stories(uuid), public.add_story(text, uuid, jsonb),
  public.view_story(uuid), public.react_story(uuid, text), public.story_viewers(uuid), public.delete_story(uuid)
to authenticated;
grant execute on all functions in schema public to service_role;
