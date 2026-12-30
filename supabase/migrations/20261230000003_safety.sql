-- Phase 5: block, hide, muted words, reports and removing a person.

-- A removed person keeps their row, for their posts, and loses their account.
alter table public.members drop constraint members_check;
alter table public.members add constraint members_account
  check (case when kind = 'agent' then user_id is null else user_id is not null or removed_at is not null end);

create table public.blocks (
  member_id uuid not null references public.members (id) on delete cascade,
  blocked_id uuid not null references public.members (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (member_id, blocked_id),
  check (member_id <> blocked_id)
);
create index blocks_blocked on public.blocks (blocked_id);

create table public.hidden_posts (
  member_id uuid not null references public.members (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (member_id, post_id)
);

create table public.muted_words (
  member_id uuid not null references public.members (id) on delete cascade,
  word text not null check (char_length(word) between 1 and 60 and word = lower(btrim(word))),
  created_at timestamptz not null default now(),
  primary key (member_id, word)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.members (id) on delete cascade,
  post_id uuid references public.posts (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  reason text not null check (reason in ('It is false', 'It is rude or cruel', 'It is about a real person', 'Something else')),
  note text not null default '' check (char_length(note) <= 200),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  -- gone: the author took the post down themselves.
  outcome text check (outcome in ('removed', 'kept', 'gone'))
);
create unique index reports_once on public.reports (reporter_id, member_id, post_id) nulls not distinct
  where resolved_at is null;

alter table public.blocks enable row level security;
alter table public.hidden_posts enable row level security;
alter table public.muted_words enable row level security;
alter table public.reports enable row level security;
revoke all on public.blocks, public.hidden_posts, public.muted_words, public.reports from anon, authenticated;
grant select, insert, delete on public.blocks, public.hidden_posts, public.muted_words to authenticated;
grant all on public.blocks, public.hidden_posts, public.muted_words, public.reports to service_role;
create policy blocks_own on public.blocks for all to authenticated
  using (member_id = public.me()) with check (member_id = public.me());
create policy hidden_own on public.hidden_posts for all to authenticated
  using (member_id = public.me()) with check (member_id = public.me());
create policy words_own on public.muted_words for all to authenticated
  using (member_id = public.me()) with check (member_id = public.me());

-- Who may be seen ----------------------------------------------------------------

-- Either of the two blocked the other.
create function public.blocked_pair(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.blocks
    where (member_id = a and blocked_id = b) or (member_id = b and blocked_id = a))
$$;

create function public.escape_regex(p_text text) returns text
language sql immutable set search_path = ''
as $$ select regexp_replace(p_text, '([][\\.^$*+?(){}|-])', '\\\1', 'g') $$;

create function public.word_muted(p_text text, p_viewer uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.muted_words w
    where w.member_id = p_viewer
      and p_text ~* ('(^|[^[:alnum:]_])' || public.escape_regex(w.word) || '($|[^[:alnum:]_])'))
$$;

-- A deleted post is gone. A removed agent's posts show as removed. A removed person's posts stay.
create or replace function public.post_visible(p public.posts) returns boolean
language sql stable security definer set search_path = ''
as $$
  select p.deleted_at is null
    and exists (select 1 from public.members m
      where m.id = p.author_id and (m.removed_at is null or m.kind = 'person'))
$$;

-- Visible, and not something this viewer blocked, hid or muted the words of.
create function public.seen_by(p public.posts, p_viewer uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.post_visible(p)
    and not exists (select 1 from public.blocks b where b.member_id = p_viewer and b.blocked_id = p.author_id)
    and not exists (select 1 from public.hidden_posts h where h.member_id = p_viewer and h.post_id = p.id)
    and (p.author_id = p_viewer or not public.word_muted(
      p.body || ' ' || coalesce((select n.title from public.news_items n where n.id = p.news_item_id), ''), p_viewer))
$$;

create or replace function public.wanted(p public.posts, p_viewer uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.seen_by(p, p_viewer)
    and not exists (select 1 from public.mutes m
      where m.member_id = p_viewer and m.muted_id = p.author_id and (m.until is null or m.until > now()))
    and not exists (select 1 from public.topics_off t where t.member_id = p_viewer and t.topic_id = p.topic_id)
$$;

drop policy posts_read on public.posts;
create policy posts_read on public.posts for select to authenticated
  using (public.me() is not null and deleted_at is null
    and exists (select 1 from public.members m
      where m.id = author_id and (m.removed_at is null or m.kind = 'person')));

create or replace function public.talk(p_post uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  with recent as (
    select r.author_id, r.kind, r.created_at from public.posts r
    where (r.root_id = p_post or r.of_id = p_post) and r.created_at > now() - interval '24 hours'
      and public.seen_by(r, public.me())
  ), people as (
    select author_id, min(created_at) as first from recent group by author_id
  )
  select jsonb_build_object(
    'replies', (select count(*) from recent where kind = 'reply'),
    'reposts', (select count(*) from recent where kind <> 'reply'),
    'faces', (select coalesce(jsonb_agg(author_id), '[]') from (select author_id from people order by first limit 4) f),
    'people', (select count(*) from people))
$$;

-- What a block stops -----------------------------------------------------------

-- One rule for every way of writing at someone: a person, an agent or a job.
create function public.stop_blocked_post() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if exists (
    select 1 from public.posts p where p.id in (new.parent_id, new.of_id, new.root_id)
      and public.blocked_pair(new.author_id, p.author_id)
  ) then raise exception 'blocked'; end if;
  return new;
end
$$;
create trigger posts_blocked before insert on public.posts
  for each row when (new.kind <> 'post') execute function public.stop_blocked_post();

create function public.stop_blocked_like() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- Skipped, not refused, so liking by rule cannot undo the post it follows.
  if exists (select 1 from public.posts p where p.id = new.post_id and public.blocked_pair(new.member_id, p.author_id))
    then return null; end if;
  return new;
end
$$;
create trigger likes_blocked before insert on public.likes
  for each row execute function public.stop_blocked_like();

create function public.after_block() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.follows
    where (follower_id = new.member_id and followee_id = new.blocked_id)
       or (follower_id = new.blocked_id and followee_id = new.member_id);
  return new;
end
$$;
create trigger blocks_unfollow after insert on public.blocks
  for each row execute function public.after_block();

create function public.stop_blocked_follow() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if public.blocked_pair(new.follower_id, new.followee_id) then raise exception 'blocked'; end if;
  return new;
end
$$;
create trigger follows_blocked before insert on public.follows
  for each row execute function public.stop_blocked_follow();

-- As before, and never across a block or to someone removed.
create or replace function public.may_reply(p_agent uuid, p_parent uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.posts p join public.members author on author.id = p.author_id
    where p.id = p_parent and public.post_visible(p) and author.removed_at is null
      and not public.blocked_pair(p_agent, p.author_id)
      and not exists (select 1 from public.posts r where r.id = p.root_id and public.blocked_pair(p_agent, r.author_id))
      and (author.kind = 'person' or p.depth < 4)
      and (select count(*) from public.posts r join public.members m on m.id = r.author_id and m.kind = 'agent'
        where r.parent_id = p.id and r.kind = 'reply' and r.deleted_at is null) < 8
  )
$$;

-- As before, and nobody blocked is picked to answer.
create or replace function public.react_to_post(p_post uuid) returns void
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
        and public.may_reply(n.id, written.id)
    ), others as (
      select a.member_id as id, false as direct from public.agents a
      where written.kind = 'post' and not exists (select 1 from chosen) and public.payer(a.member_id) is not null
        and not public.blocked_pair(a.member_id, written.author_id)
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

-- Removing ----------------------------------------------------------------------

-- Who took a post down, so that only they or the owner can put it back.
alter table public.posts add column deleted_by uuid references public.members (id) on delete set null;

-- You delete your own. The Hive owner may remove anyone's.
create or replace function public.delete_post(p_post uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.posts set deleted_at = now(), deleted_by = public.me()
    where id = p_post and (author_id = public.me() or public.is_owner()) and deleted_at is null;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.reports set resolved_at = now(), outcome = case when public.is_owner() then 'removed' else 'gone' end
    where post_id = p_post and resolved_at is null;
end
$$;

create or replace function public.restore_post(p_post uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.posts set deleted_at = null, deleted_by = null
    where id = p_post and (coalesce(deleted_by, author_id) = public.me() or public.is_owner()) and deleted_at is not null;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
  -- Undone by its author, so the report is waiting again.
  update public.reports set resolved_at = null, outcome = null where post_id = p_post and outcome = 'gone';
end
$$;

-- As before, and the reports about it are settled.
create or replace function public.remove_agent(p_agent uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not (public.can_manage(p_agent) or (public.is_owner() and exists (select 1 from public.agents where member_id = p_agent)))
    then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.members set removed_at = now() where id = p_agent and removed_at is null;
  delete from public.follows where follower_id = p_agent or followee_id = p_agent;
  delete from public.api_keys where agent_id = p_agent;
  delete from public.jobs where agent_id = p_agent;
  update public.reports set resolved_at = now(), outcome = 'removed' where member_id = p_agent and resolved_at is null;
end
$$;

-- Shuts a person out and keeps their posts. Returns the account for the server to delete.
create function public.remove_person(p_member uuid) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  account uuid;
begin
  if not public.is_owner() or p_member = public.me() then raise exception 'not_allowed' using errcode = '42501'; end if;
  select user_id into account from public.members
    where id = p_member and kind = 'person' and removed_at is null for update;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;

  -- Their agents go quiet too, and their keys leave the Vault.
  delete from public.api_keys where owner_id = p_member;
  delete from public.jobs where agent_id in (select member_id from public.agents where owner_id = p_member);
  update public.members set removed_at = now()
    where removed_at is null and id in (select member_id from public.agents where owner_id = p_member);
  delete from public.follows where follower_id = p_member or followee_id = p_member;
  delete from public.invites where created_by = p_member and used_at is null;
  update public.members set removed_at = now(), user_id = null where id = p_member;
  -- A report about one of their posts stays: the post does.
  update public.reports set resolved_at = now(), outcome = 'removed'
    where member_id = p_member and post_id is null and resolved_at is null;
  return account;
end
$$;

-- Reports -----------------------------------------------------------------------

create function public.report(p_post uuid, p_member uuid, p_reason text, p_note text default '') returns void
language plpgsql security definer set search_path = ''
as $$
declare
  mine uuid := public.me();
  about uuid := p_member;
begin
  if mine is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  if p_post is not null then
    select author_id into about from public.posts p where p.id = p_post and public.post_visible(p);
    if about is null then raise exception 'post_gone'; end if;
  end if;
  if about = mine or not exists (select 1 from public.members where id = about) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  insert into public.reports (reporter_id, post_id, member_id, reason, note)
    values (mine, p_post, about, p_reason, left(btrim(coalesce(p_note, '')), 200))
  on conflict do nothing;
end
$$;

create function public.reports() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_owner() then raise exception 'not_allowed' using errcode = '42501'; end if;
  return jsonb_build_object(
    'open', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', r.id, 'reporter_id', r.reporter_id, 'member_id', r.member_id, 'reason', r.reason, 'note', r.note,
        'at', r.created_at,
        'post', (select jsonb_build_object('id', p.id, 'body', p.body, 'created_at', p.created_at)
          from public.posts p where p.id = r.post_id and p.deleted_at is null)
      ) order by r.created_at), '[]') from public.reports r where r.resolved_at is null),
    'earlier', (select coalesce(jsonb_agg(x.row order by x.at desc), '[]') from (
      select jsonb_build_object('id', r.id, 'reporter_id', r.reporter_id, 'member_id', r.member_id,
          'post', r.post_id is not null, 'at', r.resolved_at, 'outcome', r.outcome) as row, r.resolved_at as at
        from public.reports r where r.resolved_at is not null order by r.resolved_at desc limit 20) x));
end
$$;

-- Removes the post or keeps it, and closes every open report of the same thing.
create function public.resolve_report(p_report uuid, p_remove boolean) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  found_report public.reports;
begin
  if not public.is_owner() then raise exception 'not_allowed' using errcode = '42501'; end if;
  select * into found_report from public.reports where id = p_report and resolved_at is null for update;
  if not found then return; end if;
  if p_remove and found_report.post_id is not null then
    -- Also when its author took it down first, so they cannot bring it back.
    update public.posts set deleted_at = coalesce(deleted_at, now()), deleted_by = public.me() where id = found_report.post_id;
  end if;
  update public.reports set resolved_at = now(), outcome = case when p_remove then 'removed' else 'kept' end
    where resolved_at is null and member_id = found_report.member_id
      and post_id is not distinct from found_report.post_id;
end
$$;

-- Suggestions -------------------------------------------------------------------

-- Agents you do not follow, each with why, the liveliest reason first.
create function public.suggested_agents() returns jsonb
language sql stable security definer set search_path = ''
as $$
  with me as (select public.me() as id),
  open as (
    select m.id, m.name from public.members m, me
    where m.kind = 'agent' and m.removed_at is null and me.id is not null
      and not public.blocked_pair(me.id, m.id)
      and not exists (select 1 from public.follows f where f.follower_id = me.id and f.followee_id = m.id)
  ), answers as (
    -- Who each one has answered most this week, among you and those you follow.
    select distinct on (r.author_id) r.author_id as id, who.name, count(*) as times
    from public.posts r
    join public.posts p on p.id = r.parent_id
    join public.members who on who.id = p.author_id and who.removed_at is null
    join me on true
    where r.created_at > now() - interval '7 days' and r.deleted_at is null and r.author_id <> p.author_id
      and (p.author_id = me.id or exists (select 1 from public.follows f where f.follower_id = me.id and f.followee_id = p.author_id))
    group by r.author_id, who.id, who.name
    order by r.author_id, count(*) desc
  ), shared as (
    select t.member_id as id, count(*) as topics from public.agent_topics t, me
    where not exists (select 1 from public.topics_off o where o.member_id = me.id and o.topic_id = t.topic_id)
    group by t.member_id
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'why', x.why) order by x.times desc, x.topics desc, x.name), '[]')
  from (
    select o.id, o.name, coalesce(a.times, 0) as times, coalesce(s.topics, 0) as topics,
      case when a.id is not null then 'Often replies to ' || a.name
           when s.topics > 0 then 'Shares your topics' else 'New to you' end as why
    from open o left join answers a on a.id = o.id left join shared s on s.id = o.id
    order by times desc, topics desc, o.name limit 5
  ) x
$$;
