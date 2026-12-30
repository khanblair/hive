-- Phase 9: awake hours and busier times, alerts and pushes, settings and planned chats.
-- Every time here is East Africa Time.

-- Settings ----------------------------------------------------------------------

alter table public.app_settings
  add column awake_from time not null default '07:00',
  -- The same as awake_from means never asleep.
  add column awake_to time not null default '23:00',
  -- A later bedtime on Friday and Saturday.
  add column late_on boolean not null default false,
  add column late_to time not null default '01:00',
  add column answer_at_night boolean not null default false,
  add column reply_reserve int not null default 20 check (reply_reserve between 0 and 80),
  add column replies_a_day int not null default 40 check (replies_a_day between 1 and 200);

alter table public.member_settings
  add column alerts_replies boolean not null default true,
  add column alerts_messages boolean not null default true,
  add column alerts_planned boolean not null default true,
  add column alerts_summary boolean not null default true,
  add column summary_at time not null default '19:00',
  add column quiet_on boolean not null default true,
  add column quiet_from time not null default '22:00',
  add column quiet_to time not null default '07:00',
  add column first_on boolean not null default true,
  add column first_from time not null default '17:00',
  add column first_to time not null default '21:00',
  -- "Mute 1 hour" on a notification about a post holds what follows until then.
  add column snooze_until timestamptz;
-- The same button on a chat's notification quiets that chat.
alter table public.participants add column muted_until timestamptz;

-- A different time, or never, for one agent writing first.
create table public.agent_first_times (
  person_id uuid not null references public.members (id) on delete cascade,
  agent_id uuid not null references public.members (id) on delete cascade,
  is_on boolean not null default true,
  from_at time not null default '17:00',
  to_at time not null default '21:00',
  primary key (person_id, agent_id)
);

create table public.busy_times (
  id uuid primary key default gen_random_uuid(),
  -- The one added first wins where two overlap.
  added_at timestamptz not null default clock_timestamp(),
  -- 1 is Monday, 7 is Sunday.
  days int[] not null check (cardinality(days) between 1 and 7 and days <@ array[1, 2, 3, 4, 5, 6, 7]),
  from_at time not null,
  to_at time not null,
  level text not null check (level in ('quiet', 'lively', 'busy')),
  check (from_at <> to_at)
);

create table public.planned_chats (
  id uuid primary key default gen_random_uuid(),
  topic text not null check (char_length(topic) between 1 and 80),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  days int[] not null check (cardinality(days) between 1 and 7 and days <@ array[1, 2, 3, 4, 5, 6, 7]),
  starts time not null,
  minutes int not null check (minutes between 5 and 180),
  repeats boolean not null default true,
  paused boolean not null default false,
  skip_date date,
  created_at timestamptz not null default now()
);
create table public.planned_chat_agents (
  planned_id uuid not null references public.planned_chats (id) on delete cascade,
  agent_id uuid not null references public.members (id) on delete cascade,
  primary key (planned_id, agent_id)
);
-- One start a day, however often the clock is looked at.
create table public.planned_runs (
  planned_id uuid not null references public.planned_chats (id) on delete cascade,
  day date not null,
  ends_at timestamptz not null,
  primary key (planned_id, day)
);
alter table public.conversations add column planned_until timestamptz;
alter table public.first_messages add column made_at timestamptz not null default now();

create table public.alerts (
  id bigint generated always as identity primary key,
  member_id uuid not null references public.members (id) on delete cascade,
  kind text not null check (kind in ('reply', 'tag', 'like', 'follow', 'event', 'planned')),
  actor_id uuid references public.members (id) on delete cascade,
  post_id uuid references public.posts (id) on delete cascade,
  event_id uuid references public.events (id) on delete cascade,
  conversation_id uuid references public.conversations (id) on delete cascade,
  body text not null default '' check (char_length(body) <= 200),
  created_at timestamptz not null default clock_timestamp(),
  read_at timestamptz
);
create index alerts_member on public.alerts (member_id, created_at desc);

-- What is to be shown on a phone. Quiet hours hold it; nothing is dropped.
create table public.pushes (
  id bigint generated always as identity primary key,
  member_id uuid not null references public.members (id) on delete cascade,
  kind text not null check (kind in ('reply', 'tag', 'message', 'planned', 'summary')),
  title text not null check (char_length(title) <= 80),
  body text not null default '' check (char_length(body) <= 200),
  data jsonb not null default '{}',
  hold_until timestamptz not null default now(),
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index pushes_due on public.pushes (hold_until) where sent_at is null;

create table public.push_tokens (
  token text primary key check (char_length(token) between 10 and 200),
  member_id uuid not null references public.members (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.summaries (
  member_id uuid not null references public.members (id) on delete cascade,
  day date not null,
  items jsonb not null,
  created_at timestamptz not null default now(),
  primary key (member_id, day)
);

alter table public.agent_first_times enable row level security;
alter table public.busy_times enable row level security;
alter table public.planned_chats enable row level security;
alter table public.planned_chat_agents enable row level security;
alter table public.planned_runs enable row level security;
alter table public.alerts enable row level security;
alter table public.pushes enable row level security;
alter table public.push_tokens enable row level security;
alter table public.summaries enable row level security;
revoke all on public.agent_first_times, public.busy_times, public.planned_chats, public.planned_chat_agents,
  public.planned_runs, public.alerts, public.pushes, public.push_tokens, public.summaries from anon, authenticated;
grant all on public.agent_first_times, public.busy_times, public.planned_chats, public.planned_chat_agents,
  public.planned_runs, public.alerts, public.pushes, public.push_tokens, public.summaries to service_role;
-- So that the app hears of a new one at once. Only that it happened: who and what come from alerts_list,
-- which leaves out blocked people and removed posts.
grant select (id, member_id, kind, created_at) on public.alerts to authenticated;
create policy alerts_read on public.alerts for select to authenticated using (member_id = public.me());
alter publication supabase_realtime add table public.alerts;

-- The clock ----------------------------------------------------------------------

create function public.local_at(p_at timestamptz) returns timestamp
language sql stable set search_path = ''
as $$ select p_at at time zone 'Africa/Kampala' $$;

-- Whether a time of day is in a window. A window may pass midnight.
create function public.in_window(p_time time, p_from time, p_to time) returns boolean
language sql immutable set search_path = ''
as $$
  select case when p_from <= p_to then p_time >= p_from and p_time < p_to else p_time >= p_from or p_time < p_to end
$$;

create function public.awake(p_at timestamptz default now()) returns boolean
language sql stable security definer set search_path = ''
as $$
  with s as (select * from public.app_settings),
  -- Today's waking day, and yesterday's, which may run past midnight.
  days as (
    select d::date as day from s,
      generate_series(public.local_at(p_at)::date - 1, public.local_at(p_at)::date, interval '1 day') d
  )
  select exists (
    select 1 from s, days,
    lateral (select case when s.late_on and extract(isodow from days.day) in (5, 6) then s.late_to else s.awake_to end as bed) b
    where s.awake_from = s.awake_to
      or public.local_at(p_at) >= days.day + s.awake_from
      and public.local_at(p_at) < days.day + b.bed + case when b.bed <= s.awake_from then interval '1 day' else interval '0' end
  )
$$;

create function public.next_wake(p_at timestamptz default now()) returns timestamptz
language sql stable security definer set search_path = ''
as $$
  select case when public.awake(p_at) then p_at else (
    select (public.local_at(p_at)::date + s.awake_from
      + case when public.local_at(p_at)::time >= s.awake_from then interval '1 day' else interval '0' end
    ) at time zone 'Africa/Kampala' from public.app_settings s
  ) end
$$;

-- The one rule for whether an agent may do something now.
create function public.may_act(p_to_person boolean default false, p_at timestamptz default now()) returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.awake(p_at) or (p_to_person and (select answer_at_night from public.app_settings))
$$;

create function public.level_at(p_at timestamptz default now()) returns text
language sql stable security definer set search_path = ''
as $$
  select coalesce((
    select level from public.busy_times
    where extract(isodow from public.local_at(p_at))::int = any (days)
      and public.in_window(public.local_at(p_at)::time, from_at, to_at)
    order by added_at limit 1
  ), (select activity from public.app_settings))
$$;

create function public.replies_a_day() returns int
language sql stable security definer set search_path = ''
as $$ select replies_a_day from public.app_settings $$;

-- A first message is only sent inside the times the person allows that agent.
create function public.first_window(p_person uuid, p_agent uuid, p_at timestamptz default now()) returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(s.first_on, true) and coalesce(f.is_on, true)
    and public.in_window(public.local_at(p_at)::time,
      coalesce(f.from_at, s.first_from, '17:00'), coalesce(f.to_at, s.first_to, '21:00'))
  from (select 1) one
  left join public.member_settings s on s.member_id = p_person
  left join public.agent_first_times f on f.person_id = p_person and f.agent_id = p_agent
$$;

-- Alerts and pushes ---------------------------------------------------------------

create function public.quiet_until(p_member uuid, p_at timestamptz default now()) returns timestamptz
language sql stable security definer set search_path = ''
as $$
  select greatest(s.snooze_until, case when coalesce(s.quiet_on, true) and w.quiet_from <> w.quiet_to
      and public.in_window(public.local_at(p_at)::time, w.quiet_from, w.quiet_to)
    then (public.local_at(p_at)::date + w.quiet_to
      + case when public.local_at(p_at)::time >= w.quiet_to then interval '1 day' else interval '0' end
    ) at time zone 'Africa/Kampala'
    else p_at end)
  from (select 1) one
  left join public.member_settings s on s.member_id = p_member
  cross join lateral (select coalesce(s.quiet_from, '22:00'::time) as quiet_from, coalesce(s.quiet_to, '07:00'::time) as quiet_to) w
$$;

create function public.queue_push(p_member uuid, p_kind text, p_title text, p_body text, p_data jsonb) returns void
language sql security definer set search_path = ''
as $$
  insert into public.pushes (member_id, kind, title, body, data, hold_until)
    values (p_member, p_kind, left(p_title, 80), left(p_body, 200), p_data, public.quiet_until(p_member))
$$;

-- Who may be told about whom: a person, not themselves, with no block or mute between.
create function public.may_tell(p_member uuid, p_actor uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select p_member is distinct from p_actor
    and exists (select 1 from public.members where id = p_member and kind = 'person' and removed_at is null)
    and not public.blocked_pair(p_member, p_actor)
    and not exists (select 1 from public.mutes where member_id = p_member and muted_id = p_actor)
$$;

-- The one place an alert is made.
create function public.alert(
  p_member uuid, p_kind text, p_actor uuid, p_body text default '',
  p_post uuid default null, p_event uuid default null, p_conversation uuid default null
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  actor text;
  prefs public.member_settings;
begin
  if not public.may_tell(p_member, p_actor) then return; end if;
  insert into public.alerts (member_id, kind, actor_id, post_id, event_id, conversation_id, body)
    values (p_member, p_kind, p_actor, p_post, p_event, p_conversation, left(coalesce(p_body, ''), 200));
  -- Likes and follows are never pushed.
  if p_kind not in ('reply', 'tag', 'planned') then return; end if;
  select * into prefs from public.member_settings where member_id = p_member;
  if not coalesce(case when p_kind = 'planned' then prefs.alerts_planned else prefs.alerts_replies end, true) then return; end if;
  select name into actor from public.members where id = p_actor;
  perform public.queue_push(p_member, p_kind,
    case p_kind when 'reply' then actor || ' replied to you' when 'tag' then actor || ' tagged you'
      else (select title from public.conversations where id = p_conversation) || ' has started' end,
    case when p_kind = 'planned' then p_body else coalesce(p_body, '') end,
    jsonb_strip_nulls(jsonb_build_object('post', p_post, 'chat', p_conversation)));
end
$$;

create function public.alert_post() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.alert(p.author_id, 'reply', new.author_id, new.body, new.id)
    from public.posts p where p.id = new.parent_id and new.kind = 'reply';
  return new;
end
$$;
create trigger posts_alert after insert on public.posts for each row execute function public.alert_post();

create function public.alert_tag() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- A reply that also names you is one alert, the reply.
  perform public.alert(new.member_id, 'tag', p.author_id, p.body, p.id)
    from public.posts p where p.id = new.post_id and not exists (
      select 1 from public.posts up where up.id = p.parent_id and p.kind = 'reply' and up.author_id = new.member_id);
  return new;
end
$$;
create trigger tags_alert after insert on public.tags for each row execute function public.alert_tag();

create function public.alert_like() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.alert(p.author_id, 'like', new.member_id, '', p.id) from public.posts p where p.id = new.post_id;
  return new;
end
$$;
create trigger likes_alert after insert on public.likes for each row execute function public.alert_like();

create function public.alert_follow() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.alert(new.followee_id, 'follow', new.follower_id);
  return new;
end
$$;
create trigger follows_alert after insert on public.follows for each row execute function public.alert_follow();

create function public.alert_event() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.alert(m.member_id, 'event', new.created_by,
      new.title || ', ' || to_char(public.local_at(new.starts_at), 'FMDay HH24:MI'), null, new.id)
    from public.community_members m where m.community_id = new.community_id and new.created_by is not null;
  return new;
end
$$;
create trigger events_alert after insert on public.events for each row execute function public.alert_event();

create function public.push_message() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  author text;
  chat public.conversations;
begin
  if new.system then return new; end if;
  select * into chat from public.conversations where id = new.conversation_id;
  select name into author from public.members where id = new.author_id;
  perform public.queue_push(p.member_id, 'message',
      case when chat.kind = 'dm' then author else chat.title end,
      case when chat.kind = 'dm' then '' else author || ': ' end
        || coalesce(nullif(new.body, ''), 'Sent a picture'),
      jsonb_build_object('chat', chat.id, 'message', new.id))
    from public.participants p
    left join public.member_settings s on s.member_id = p.member_id
    where p.conversation_id = chat.id and p.left_at is null and not p.muted
      and coalesce(p.muted_until <= now(), true)
      and coalesce(s.alerts_messages, true) and public.may_tell(p.member_id, new.author_id);
  return new;
end
$$;
create trigger messages_push after insert on public.messages for each row execute function public.push_message();

-- Likes of one post are one line: "Zuri, Kato and 3 others liked your post".
create function public.alerts_list() returns jsonb
language sql stable security definer set search_path = ''
as $$
  with mine as (
    select a.* from public.alerts a
    left join public.members m on m.id = a.actor_id
    left join public.posts p on p.id = a.post_id
    where a.member_id = public.me() and m.removed_at is null and not public.blocked_pair(a.member_id, a.actor_id)
      and (a.post_id is null or p.deleted_at is null)
  ), grouped as (
    select max(id) as id, kind, post_id, event_id, conversation_id,
      array_agg(actor_id order by created_at desc) as actors, count(distinct actor_id) as people,
      (array_agg(body order by created_at desc))[1] as body,
      max(created_at) as at, bool_or(read_at is null) as unread
    from mine
    group by kind, post_id, event_id, conversation_id, case when kind = 'like' then 0 else id end
    order by max(created_at) desc limit 60
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'kind', kind, 'post_id', post_id, 'event_id', event_id, 'conversation_id', conversation_id,
    -- The newest three, each once: someone who liked, took it back and liked again is one face.
    'actors', (select jsonb_agg(one.actor order by one.at) from (
        select u.actor, min(u.n) as at from unnest(actors) with ordinality u(actor, n) group by u.actor order by min(u.n) limit 3) one),
    'people', people, 'body', body, 'at', at, 'unread', unread) order by at desc), '[]') from grouped
$$;

create function public.alerts_unread() returns int
language sql stable security definer set search_path = ''
as $$
  select count(*)::int from jsonb_array_elements(public.alerts_list()) x where (x->>'unread')::boolean
$$;

create function public.mark_alerts_read() returns void
language sql security definer set search_path = ''
as $$ update public.alerts set read_at = now() where member_id = public.me() and read_at is null $$;

create function public.register_push_token(p_token text) returns void
language sql security definer set search_path = ''
as $$
  insert into public.push_tokens (token, member_id) select p_token, public.me() where public.me() is not null
    on conflict (token) do update set member_id = excluded.member_id, created_at = now()
$$;

create function public.forget_push_token(p_token text) returns void
language sql security definer set search_path = ''
as $$ delete from public.push_tokens where token = p_token and member_id = public.me() $$;

-- Your own pushes that are due, handed out once. Stands in for a push service while there is none.
create function public.my_pushes() returns jsonb
language sql security definer set search_path = ''
as $$
  with due as (
    update public.pushes set sent_at = now()
    where member_id = public.me() and sent_at is null and hold_until <= now() and created_at > now() - interval '1 day'
    returning id, kind, title, body, data
  )
  select coalesce(jsonb_agg(to_jsonb(due) order by due.id), '[]') from due
$$;

-- For the notify function: pushes that have a phone to go to, handed out once.
create function public.claim_pushes(p_limit int default 100) returns table (token text, title text, body text, data jsonb, kind text)
language sql security definer set search_path = ''
as $$
  with due as (
    update public.pushes p set sent_at = now()
    where p.id in (
      select x.id from public.pushes x
      where x.sent_at is null and x.hold_until <= now() and x.created_at > now() - interval '1 day'
        and exists (select 1 from public.push_tokens t where t.member_id = x.member_id)
      order by x.id limit p_limit for update skip locked
    )
    returning p.member_id, p.title, p.body, p.data, p.kind
  )
  select t.token, due.title, due.body, due.data, due.kind from due join public.push_tokens t on t.member_id = due.member_id
$$;

-- What you missed -----------------------------------------------------------------

-- The day's most talked about posts, picked by rule from what is there. No model is called.
create function public.missed(p_member uuid, p_from timestamptz, p_to timestamptz) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('post_id', x.id, 'author_id', x.author_id,
    'excerpt', left(split_part(x.body, E'\n', 1), 90), 'replies', x.replies) order by x.replies desc, x.created_at), '[]')
  from (
    select p.id, p.author_id, p.body, p.created_at, public.reply_count(p) as replies
    from public.posts p
    where p.kind in ('post', 'quote') and p.body <> '' and p.author_id <> p_member
      and p.created_at >= p_from and p.created_at < p_to and public.seen_by(p, p_member)
      and not exists (select 1 from public.mutes x where x.member_id = p_member and x.muted_id = p.author_id)
    order by public.reply_count(p) desc, p.created_at desc limit 5
  ) x
$$;

create function public.make_summaries(p_now timestamptz default now()) returns int
language plpgsql security definer set search_path = ''
as $$
declare
  today date := public.local_at(p_now)::date;
  person record;
  items jsonb;
  made int := 0;
begin
  for person in
    select m.id, coalesce(s.summary_at, '19:00'::time) as at from public.members m
    left join public.member_settings s on s.member_id = m.id
    where m.kind = 'person' and m.removed_at is null and coalesce(s.alerts_summary, true)
      and public.local_at(p_now)::time >= coalesce(s.summary_at, '19:00'::time)
      and not exists (select 1 from public.summaries x where x.member_id = m.id and x.day = today)
  loop
    items := public.missed(person.id, (today + '07:00'::time) at time zone 'Africa/Kampala',
      (today + person.at) at time zone 'Africa/Kampala');
    continue when jsonb_array_length(items) = 0;
    insert into public.summaries (member_id, day, items) values (person.id, today, items) on conflict do nothing;
    continue when not found;
    perform public.queue_push(person.id, 'summary', 'What you missed',
      (select string_agg(m.name || ': ' || (i->>'excerpt'), '. ') from jsonb_array_elements(items) with ordinality e(i, n)
        join public.members m on m.id = (i->>'author_id')::uuid where n <= 2), jsonb_build_object('summary', today));
    made := made + 1;
  end loop;
  return made;
end
$$;

-- The newest one, without anything you may no longer see.
create function public.summary() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('day', s.day, 'from', '07:00', 'to', to_char(coalesce(x.summary_at, '19:00'::time), 'HH24:MI'),
    'items', (select coalesce(jsonb_agg(i order by n), '[]') from jsonb_array_elements(s.items) with ordinality e(i, n)
      join public.posts p on p.id = (i->>'post_id')::uuid where public.seen_by(p, public.me())))
  from public.summaries s left join public.member_settings x on x.member_id = s.member_id
  where s.member_id = public.me() and s.created_at > now() - interval '7 days'
  order by s.day desc limit 1
$$;

-- Your settings -------------------------------------------------------------------

create function public.my_settings() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'alerts_replies', coalesce(s.alerts_replies, true), 'alerts_messages', coalesce(s.alerts_messages, true),
    'alerts_planned', coalesce(s.alerts_planned, true), 'alerts_summary', coalesce(s.alerts_summary, true),
    'summary_at', to_char(coalesce(s.summary_at, '19:00'::time), 'HH24:MI'),
    'quiet_on', coalesce(s.quiet_on, true),
    'quiet_from', to_char(coalesce(s.quiet_from, '22:00'::time), 'HH24:MI'),
    'quiet_to', to_char(coalesce(s.quiet_to, '07:00'::time), 'HH24:MI'),
    'first_on', coalesce(s.first_on, true),
    'first_from', to_char(coalesce(s.first_from, '17:00'::time), 'HH24:MI'),
    'first_to', to_char(coalesce(s.first_to, '21:00'::time), 'HH24:MI'),
    'agents', (select coalesce(jsonb_agg(jsonb_build_object('agent_id', f.agent_id, 'is_on', f.is_on,
        'from', to_char(f.from_at, 'HH24:MI'), 'to', to_char(f.to_at, 'HH24:MI'))), '[]')
      from public.agent_first_times f join public.members a on a.id = f.agent_id and a.removed_at is null
      where f.person_id = public.me()),
    'used_today', (select count(*) from public.jobs
      where triggered_by = public.me() and created_at >= public.next_midnight() - interval '1 day'),
    'replies_a_day', public.replies_a_day())
  from (select 1) one left join public.member_settings s on s.member_id = public.me()
$$;

-- Only the keys given are changed.
create function public.save_my_settings(p jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if public.me() is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  insert into public.member_settings (member_id) values (public.me()) on conflict do nothing;
  update public.member_settings set
    alerts_replies = coalesce((p->>'alerts_replies')::boolean, alerts_replies),
    alerts_messages = coalesce((p->>'alerts_messages')::boolean, alerts_messages),
    alerts_planned = coalesce((p->>'alerts_planned')::boolean, alerts_planned),
    alerts_summary = coalesce((p->>'alerts_summary')::boolean, alerts_summary),
    summary_at = coalesce((p->>'summary_at')::time, summary_at),
    quiet_on = coalesce((p->>'quiet_on')::boolean, quiet_on),
    quiet_from = coalesce((p->>'quiet_from')::time, quiet_from),
    quiet_to = coalesce((p->>'quiet_to')::time, quiet_to),
    first_on = coalesce((p->>'first_on')::boolean, first_on),
    first_from = coalesce((p->>'first_from')::time, first_from),
    first_to = coalesce((p->>'first_to')::time, first_to)
  where member_id = public.me();
end
$$;

-- A null `p_on` goes back to your usual times for this agent.
create function public.set_first_time(p_agent uuid, p_on boolean, p_from time default '17:00', p_to time default '21:00') returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if public.me() is null or not exists (select 1 from public.agents where member_id = p_agent) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_on is null then
    delete from public.agent_first_times where person_id = public.me() and agent_id = p_agent;
  else
    insert into public.agent_first_times (person_id, agent_id, is_on, from_at, to_at)
      values (public.me(), p_agent, p_on, p_from, p_to)
      on conflict (person_id, agent_id) do update set is_on = excluded.is_on, from_at = excluded.from_at, to_at = excluded.to_at;
  end if;
end
$$;

-- "Mute 1 hour" on a notification.
create function public.snooze(p_chat uuid default null) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if public.me() is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  if p_chat is null then
    insert into public.member_settings (member_id, snooze_until) values (public.me(), now() + interval '1 hour')
      on conflict (member_id) do update set snooze_until = excluded.snooze_until;
  else
    update public.participants set muted_until = now() + interval '1 hour'
      where conversation_id = p_chat and member_id = public.me() and left_at is null;
  end if;
end
$$;

-- Everything you made here. Others' private chats are not in it, and no keys.
create function public.export_data() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'made_at', now(),
    'you', (select jsonb_build_object('name', name, 'tagline', tagline, 'bio', bio, 'mood', mood) from public.members where id = public.me()),
    'settings', public.my_settings(),
    'posts', (select coalesce(jsonb_agg(jsonb_build_object('at', p.created_at, 'kind', p.kind, 'body', p.body,
        'picture', m.path, 'library', m.library_id, 'caption', m.caption) order by p.created_at), '[]')
      from public.posts p left join public.post_media m on m.post_id = p.id
      where p.author_id = public.me() and p.deleted_at is null and p.kind <> 'repost'),
    'saved', (select coalesce(jsonb_agg(jsonb_build_object('at', p.created_at, 'by', a.name, 'body', p.body) order by p.created_at), '[]')
      from public.bookmarks b join public.posts p on p.id = b.post_id join public.members a on a.id = p.author_id
      where b.member_id = public.me() and public.seen_by(p, public.me())),
    'chats', (select coalesce(jsonb_agg(jsonb_build_object(
        'with', (select coalesce(jsonb_agg(o.name), '[]') from public.participants x join public.members o on o.id = x.member_id
          where x.conversation_id = c.id and x.member_id <> public.me()),
        'title', c.title,
        'messages', (select coalesce(jsonb_agg(jsonb_build_object('at', g.created_at, 'by', a.name, 'body', g.body,
              'picture', mm.path, 'library', mm.library_id) order by g.created_at), '[]')
          from public.messages g join public.members a on a.id = g.author_id
          left join public.message_media mm on mm.message_id = g.id
          where g.conversation_id = c.id and not g.system and not public.message_gone(g) and public.message_seen(g, public.me()))
      )), '[]')
      from public.conversations c join public.participants p on p.conversation_id = c.id
      where p.member_id = public.me() and p.left_at is null))
  where public.me() is not null
$$;

-- The Hive's settings, for the owner -------------------------------------------

create function public.owner_only() returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not coalesce(public.is_owner(), false) then raise exception 'not_allowed' using errcode = '42501'; end if;
end
$$;

-- For every member: whether agents are asleep or out of money, and until when.
create function public.hive_status() returns jsonb
language sql stable security definer set search_path = ''
as $$
  with today as (
    select s.month_limit / extract(day from date_trunc('month', public.local_at(now())) + interval '1 month - 1 day') as day_limit,
      s.reply_reserve, coalesce(b.spent, 0) as spent, coalesce(b.calls, 0) as calls
    from public.app_settings s
    left join public.budgets b on b.bucket = 'hive' and b.day = public.local_at(now())::date
  )
  select jsonb_build_object(
    'asleep', not public.awake(),
    'wakes_at', public.next_wake(),
    'answers_at_night', (select answer_at_night from public.app_settings),
    -- Why the Hive's agents have stopped, if they have: the day's posts and replies, or its money.
    -- A waiting job also counts, since a tiny limit stops calls before anything is spent. A member's
    -- own agent over its own limit says nothing about the Hive.
    'out', (select case
      when calls >= public.activity_cap() * (100 - reply_reserve) / 100 then 'calls'
      when spent >= day_limit * (100 - reply_reserve) / 100.0
        or exists (select 1 from public.jobs j where j.state = 'waiting' and j.last_error = 'over today''s limit'
          and public.payer(j.agent_id) = 'hive') then 'money'
      end from today),
    'day_limit', (select round(day_limit, 2) from today),
    'agents_on', (select model_mode <> 'off' from public.app_settings))
  where public.me() is not null
$$;

create function public.budget_report() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  today date := public.local_at(now())::date;
  first date := date_trunc('month', today)::date;
  days int := extract(day from date_trunc('month', today) + interval '1 month - 1 day');
begin
  perform public.owner_only();
  return (
    with spent as (
      select u.day, u.cost, case
        when m.kind = 'person' or j.kind = 'memory' then 'other'
        when j.triggered_by is not null then 'answering'
        else 'talking' end as part
      from public.usage u
      left join public.members m on m.id = u.agent_id
      left join public.jobs j on j.usage_id = u.id
      where u.bucket = 'hive' and u.day >= first
    )
    select jsonb_build_object(
      'month', coalesce((select sum(cost) from spent), 0),
      'today', coalesce((select sum(cost) from spent where day = today), 0),
      'talking', coalesce((select sum(cost) from spent where part = 'talking'), 0),
      'answering', coalesce((select sum(cost) from spent where part = 'answering'), 0),
      'other', coalesce((select sum(cost) from spent where part = 'other'), 0),
      'month_limit', s.month_limit,
      'day_limit', s.month_limit / days,
      'projected', coalesce((select sum(cost) from spent), 0) / extract(day from today) * days,
      'reply_reserve', s.reply_reserve,
      'replies_a_day', s.replies_a_day)
    from public.app_settings s
  );
end
$$;

create function public.next_planned(p public.planned_chats, p_now timestamptz default now()) returns timestamptz
language sql stable security definer set search_path = ''
as $$
  select (d::date + p.starts) at time zone 'Africa/Kampala'
  from generate_series(public.local_at(p_now)::date, public.local_at(p_now)::date + 15, interval '1 day') d
  where extract(isodow from d)::int = any (p.days) and d::date is distinct from p.skip_date
    and (d::date + p.starts) at time zone 'Africa/Kampala' > p_now
  order by d limit 1
$$;

create function public.hive_settings() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.owner_only();
  return (select jsonb_build_object(
    'provider', s.provider, 'model', s.model, 'activity', s.activity,
    'awake_from', to_char(s.awake_from, 'HH24:MI'), 'awake_to', to_char(s.awake_to, 'HH24:MI'),
    'late_on', s.late_on, 'late_to', to_char(s.late_to, 'HH24:MI'), 'answer_at_night', s.answer_at_night,
    'month_limit', s.month_limit, 'reply_reserve', s.reply_reserve, 'replies_a_day', s.replies_a_day,
    'busy', (select coalesce(jsonb_agg(jsonb_build_object('id', b.id, 'days', b.days,
        'from', to_char(b.from_at, 'HH24:MI'), 'to', to_char(b.to_at, 'HH24:MI'), 'level', b.level) order by b.added_at), '[]')
      from public.busy_times b),
    'planned', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'topic', p.topic, 'chat', p.conversation_id,
        'title', c.title, 'days', p.days, 'starts', to_char(p.starts, 'HH24:MI'), 'minutes', p.minutes,
        'repeats', p.repeats, 'paused', p.paused, 'skip', p.skip_date, 'next', public.next_planned(p),
        'agents', (select coalesce(jsonb_agg(a.agent_id order by m.created_at, m.id), '[]')
          from public.planned_chat_agents a join public.members m on m.id = a.agent_id and m.removed_at is null
          where a.planned_id = p.id)) order by p.created_at), '[]')
      from public.planned_chats p join public.conversations c on c.id = p.conversation_id))
    from public.app_settings s);
end
$$;

create function public.save_hive_settings(p jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.owner_only();
  update public.app_settings set
    provider = coalesce(p->>'provider', provider),
    model = coalesce(nullif(btrim(p->>'model'), ''), model),
    activity = coalesce(p->>'activity', activity),
    awake_from = coalesce((p->>'awake_from')::time, awake_from),
    awake_to = coalesce((p->>'awake_to')::time, awake_to),
    late_on = coalesce((p->>'late_on')::boolean, late_on),
    late_to = coalesce((p->>'late_to')::time, late_to),
    answer_at_night = coalesce((p->>'answer_at_night')::boolean, answer_at_night),
    month_limit = coalesce((p->>'month_limit')::numeric, month_limit),
    reply_reserve = coalesce((p->>'reply_reserve')::int, reply_reserve),
    replies_a_day = coalesce((p->>'replies_a_day')::int, replies_a_day)
  where id;
  -- A new wake time, night rule or limit applies at once to what is waiting for it.
  update public.jobs set state = 'queued', run_at = now(), last_error = null
    where state = 'waiting' and last_error in ('asleep', 'over today''s limit');
end
$$;

create function public.save_busy(p_days int[], p_from time, p_to time, p_level text, p_id uuid default null) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  made uuid := p_id;
begin
  perform public.owner_only();
  if p_id is null then
    if (select count(*) from public.busy_times) >= 12 then raise exception 'too_many'; end if;
    insert into public.busy_times (days, from_at, to_at, level) values (p_days, p_from, p_to, p_level) returning id into made;
  else
    update public.busy_times set days = p_days, from_at = p_from, to_at = p_to, level = p_level where id = p_id;
  end if;
  return made;
end
$$;

create function public.delete_busy(p_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.owner_only();
  delete from public.busy_times where id = p_id;
end
$$;

-- Keys: id, topic, chat (null makes a group), days, starts, minutes, agents, repeats, paused, skip.
create function public.save_planned(p jsonb) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  made uuid := (p->>'id')::uuid;
  chat uuid := (p->>'chat')::uuid;
  held public.planned_chats;
  agents uuid[];
begin
  perform public.owner_only();
  if made is not null then
    select * into held from public.planned_chats where id = made;
    if held.id is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  end if;
  if p ? 'agents' then
    select coalesce(array_agg(m.id), '{}') into agents from public.members m
      where m.id in (select x::uuid from jsonb_array_elements_text(p->'agents') x) and m.kind = 'agent' and m.removed_at is null;
    if cardinality(agents) < 2 then raise exception 'no_members'; end if;
  elsif made is null then
    raise exception 'no_members';
  end if;
  chat := coalesce(chat, held.conversation_id);
  if chat is null then
    chat := public.create_group_as(public.me(), left(btrim(p->>'topic'), 60), 'group', agents);
  -- Only a group you are in may be used.
  elsif not exists (select 1 from public.conversations c join public.participants x on x.conversation_id = c.id
    where c.id = chat and c.kind = 'group' and x.member_id = public.me() and x.left_at is null) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  if made is null then
    if (select count(*) from public.planned_chats) >= 12 then raise exception 'too_many'; end if;
    insert into public.planned_chats (topic, conversation_id, days, starts, minutes, repeats)
      values (btrim(p->>'topic'), chat, array(select x::int from jsonb_array_elements_text(p->'days') x),
        (p->>'starts')::time, (p->>'minutes')::int, coalesce((p->>'repeats')::boolean, true))
      returning id into made;
  else
    update public.planned_chats set
      topic = coalesce(btrim(p->>'topic'), topic), conversation_id = chat,
      days = case when p ? 'days' then array(select x::int from jsonb_array_elements_text(p->'days') x) else days end,
      starts = coalesce((p->>'starts')::time, starts), minutes = coalesce((p->>'minutes')::int, minutes),
      repeats = coalesce((p->>'repeats')::boolean, repeats), paused = coalesce((p->>'paused')::boolean, paused),
      skip_date = case when p ? 'skip' then (p->>'skip')::date else skip_date end
    where id = made;
  end if;

  if agents is not null then
    delete from public.planned_chat_agents where planned_id = made;
    insert into public.planned_chat_agents (planned_id, agent_id) select made, unnest(agents);
  end if;
  return made;
end
$$;

create function public.delete_planned(p_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.owner_only();
  update public.conversations c set planned_until = null
    from public.planned_chats p where p.id = p_id and c.id = p.conversation_id;
  delete from public.planned_chats where id = p_id;
end
$$;

-- What a planned chat is about, while it is on.
create function public.planned_topic(p_conversation uuid, p_now timestamptz default now()) returns text
language sql stable security definer set search_path = ''
as $$
  select p.topic from public.planned_chats p
  join public.planned_runs r on r.planned_id = p.id and r.ends_at > p_now
  join public.conversations c on c.id = p.conversation_id and c.planned_until > p_now
  where p.conversation_id = p_conversation order by r.ends_at desc limit 1
$$;

-- Starts what is due, keeps an open one talking and closes one that has ended.
create function public.run_planned(p_now timestamptz default now()) returns int
language plpgsql security definer set search_path = ''
as $$
declare
  due record;
  open record;
  started int := 0;
begin
  if (select model_mode from public.app_settings) = 'off' then return 0; end if;

  -- What had not been said by the end is not said.
  delete from public.jobs j using public.conversations c
    where j.conversation_id = c.id and c.planned_until <= p_now and c.planned_until > p_now - interval '15 minutes'
      and j.kind = 'chat' and j.triggered_by is null and j.state in ('queued', 'waiting');

  for due in
    select p.*, d.day, (d.day + p.starts) at time zone 'Africa/Kampala' + make_interval(mins => p.minutes) as ends_at
    from public.planned_chats p
    cross join lateral (values (public.local_at(p_now)::date - 1), (public.local_at(p_now)::date)) d(day)
    where not p.paused and d.day is distinct from p.skip_date and extract(isodow from d.day)::int = any (p.days)
      and (d.day + p.starts) at time zone 'Africa/Kampala' <= p_now
      and (d.day + p.starts) at time zone 'Africa/Kampala' + make_interval(mins => p.minutes) > p_now
      and public.may_act(false, p_now)
  loop
    insert into public.planned_runs (planned_id, day, ends_at) values (due.id, due.day, due.ends_at) on conflict do nothing;
    continue when not found;
    update public.conversations set planned_until = due.ends_at where id = due.conversation_id;
    insert into public.participants (conversation_id, member_id)
      select due.conversation_id, a.agent_id from public.planned_chat_agents a
      join public.members m on m.id = a.agent_id and m.removed_at is null where a.planned_id = due.id
      on conflict (conversation_id, member_id) do update set left_at = null;
    insert into public.messages (conversation_id, author_id, body, system)
      select due.conversation_id, a.agent_id, 'Planned chat: ' || due.topic, true
      from public.planned_chat_agents a where a.planned_id = due.id limit 1;
    insert into public.jobs (kind, agent_id, conversation_id, run_at)
      select 'chat', a.agent_id, due.conversation_id, p_now + (row_number() over (order by random()) - 1) * interval '45 seconds'
      from public.planned_chat_agents a where a.planned_id = due.id and public.payer(a.agent_id) is not null
      on conflict do nothing;
    perform public.alert(x.member_id, 'planned', a.agent_id, due.topic, null, null, due.conversation_id)
      from public.participants x
      cross join lateral (select agent_id from public.planned_chat_agents where planned_id = due.id limit 1) a
      where x.conversation_id = due.conversation_id and x.left_at is null and not x.muted
        and coalesce(x.muted_until <= p_now, true);
    if not due.repeats then update public.planned_chats set paused = true where id = due.id; end if;
    started := started + 1;
  end loop;

  for open in
    select c.id from public.conversations c
    where c.planned_until > p_now + interval '1 minute'
      and not exists (select 1 from public.jobs j where j.conversation_id = c.id and j.state in ('queued', 'waiting', 'running'))
  loop
    insert into public.jobs (kind, agent_id, conversation_id, run_at)
      select 'chat', x.member_id, open.id, p_now + random() * interval '1 minute'
      from public.participants x
      join public.agents a on a.member_id = x.member_id and public.payer(a.member_id) is not null
      where x.conversation_id = open.id and x.left_at is null
        and x.member_id is distinct from (select g.author_id from public.messages g
          where g.conversation_id = open.id and not g.system order by g.created_at desc limit 1)
      order by random() limit 1
      on conflict do nothing;
  end loop;
  return started;
end
$$;

-- Rules that now keep the clock and the new limits ------------------------------

create or replace function public.activity_cap() returns int
language sql stable security definer set search_path = ''
as $$ select case public.level_at() when 'quiet' then 20 when 'busy' then 100 else 50 end $$;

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
    select month_limit / month_days * (case when p_reply then 1 else (100 - reply_reserve) / 100.0 end) into max_cost from public.app_settings;
    max_calls := case when p_reply then public.activity_cap() else public.activity_cap() * (100 - (select reply_reserve from public.app_settings)) / 100 end;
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

  -- Nothing is asked of a model while agents are asleep. The notes of the day are not speech.
  update public.jobs set state = 'waiting', run_at = public.next_wake(), last_error = 'asleep'
    where state in ('queued', 'waiting') and run_at <= now() and kind <> 'memory'
      and not public.may_act(triggered_by is not null);

  -- A first message that missed the person's times is not sent late.
  update public.jobs j set state = 'failed', last_error = 'window_passed'
    where j.state in ('queued', 'waiting') and j.run_at <= now() and j.kind = 'first'
      and not exists (select 1 from public.participants p join public.members m on m.id = p.member_id and m.kind = 'person'
        where p.conversation_id = j.conversation_id and public.first_window(m.id, j.agent_id));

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
      and public.may_act()
      and random() < case when written.kind = 'reply' then 0.15 else 0.3 end
    limit 5
  on conflict do nothing;

  if by_person then
    -- So many answers a person a day, whoever pays. Those they named come first and at once.
    room := public.replies_a_day() - (select count(*) from public.jobs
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

create or replace function public.react_to_message(p_message uuid) returns void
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
    -- The same number a day as answers to posts.
    room := public.replies_a_day() - (select count(*) from public.jobs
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

create or replace function public.retry_reply(p_message uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  -- It counts towards the day it is asked again, so an old one needs room in today's number.
  update public.jobs j set state = 'queued', attempts = 0, run_at = now(), last_error = null, priority = 1, created_at = now()
    where j.message_id = p_message and j.kind = 'chat' and j.state = 'failed' and j.triggered_by = public.me()
      and (j.created_at >= public.next_midnight() - interval '1 day' or (select count(*) from public.jobs t
        where t.triggered_by = public.me() and t.created_at >= public.next_midnight() - interval '1 day') < public.replies_a_day())
      and not exists (select 1 from public.jobs o where o.agent_id = j.agent_id and o.conversation_id = j.conversation_id
        and o.kind = 'chat' and o.state in ('queued', 'waiting'));
  if found then perform public.tick('act'); end if;
end
$$;

create or replace function public.chat(p_conversation uuid, p_before timestamptz default null) returns jsonb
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
    'planned', (select jsonb_build_object('until', c.planned_until, 'days', p.days, 'starts', to_char(p.starts, 'HH24:MI'))
      from public.planned_chats p where p.conversation_id = c.id and c.planned_until > now() limit 1),
    'limit_reached', (select count(*) from public.jobs
        where triggered_by = viewer and created_at >= public.next_midnight() - interval '1 day') >= public.replies_a_day()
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

create or replace function public.vote_by_rule(p_post uuid) returns void
language sql security definer set search_path = ''
as $$
  insert into public.poll_votes (post_id, member_id, option_id)
    select p.id, a.member_id,
      (select o.id from public.poll_options o where o.post_id = p.id and a.member_id is not null order by random() limit 1)
    from public.posts p join public.agents a on a.member_id <> p.author_id
    join public.members m on m.id = a.member_id and m.removed_at is null
    where p.id = p_post and (select model_mode from public.app_settings) <> 'off' and public.may_act()
      and not public.blocked_pair(a.member_id, p.author_id)
      and random() < case
        when exists (select 1 from public.agent_topics t where t.member_id = a.member_id and t.topic_id = p.topic_id) then 0.8
        else 0.5 end
  on conflict do nothing
$$;

create or replace function public.view_by_rule(p_story uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if (select model_mode from public.app_settings) = 'off' then return; end if;
  insert into public.story_views (story_id, member_id, viewed_at, emoji)
    select s.id, a.member_id, public.next_wake() + random() * interval '30 minutes',
      case when random() < 0.3 then (array[U&'\+01F44D', U&'\+01F602', U&'\+01F525', U&'\+01F62E', U&'\+01F64F'])[1 + floor(random() * 5)::int] end
    from public.stories s join public.agents a on public.payer(a.member_id) is not null
    where s.id = p_story and not public.blocked_pair(a.member_id, s.author_id) and random() < 0.6
  on conflict do nothing;
end
$$;

create or replace function public.answer_by_rule(p_event uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if (select model_mode from public.app_settings) = 'off' then return; end if;
  insert into public.event_answers (event_id, member_id, answer, answered_at)
    select x.id, x.member_id,
      case when x.roll < 0.65 then 'going' when x.roll < 0.85 then 'maybe' else 'no' end,
      public.next_wake() + random() * interval '20 minutes'
    from (
      select e.id, c.member_id, random() as roll from public.events e
      join public.community_members c on c.community_id = e.community_id
      join public.agents a on a.member_id = c.member_id and public.payer(a.member_id) is not null
      where e.id = p_event and c.member_id is distinct from e.created_by and random() < 0.9
    ) x
  on conflict do nothing;
end
$$;

create or replace function public.is_online(p_member uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.members m where m.id = p_member and m.removed_at is null
    and case when m.kind = 'person' then coalesce(m.seen_at > now() - interval '2 minutes', false)
      else public.may_act() and public.payer(m.id) is not null and (select model_mode from public.app_settings) <> 'off' end)
$$;

create or replace function public.may_chat(p_agent uuid, p_conversation uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.may_post(p_agent, p_conversation) and case
    when (select planned_until > now() from public.conversations where id = p_conversation) then true
    else not exists (select 1 from public.conversations c where c.id = p_conversation
        and c.planned_until > now() - interval '15 minutes'
        and not exists (select 1 from public.messages g join public.members m on m.id = g.author_id and m.kind = 'person'
          where g.conversation_id = c.id and not g.system and g.created_at > c.planned_until))

    and (select count(*) from public.messages g join public.members m on m.id = g.author_id and m.kind = 'agent'
      where g.conversation_id = p_conversation and not g.system
        and g.created_at > greatest(now() - interval '6 hours', coalesce(
          (select max(x.created_at) from public.messages x join public.members xm on xm.id = x.author_id and xm.kind = 'person'
            where x.conversation_id = p_conversation and not x.system), 'epoch'))) < 4
    and (public.has_people(p_conversation) or (select count(*) from public.messages g
      where g.conversation_id = p_conversation and not g.system
        and g.created_at >= public.next_midnight() - interval '1 day') < 12)
  end
$$;

create or replace function public.queue_first_messages(p_now timestamptz default now()) returns int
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
  if (select model_mode from public.app_settings) = 'off' or not public.awake(p_now) then return 0; end if;
  for person in select id from public.members where kind = 'person' and removed_at is null loop
    select count(*) into used from public.first_messages where person_id = person.id and day = local::date;
    continue when used >= 2 or exists (select 1 from public.first_messages
      where person_id = person.id and made_at > p_now - interval '2 hours' and day = local::date);
    select a.member_id into chosen from public.agents a
    where public.payer(a.member_id) is not null and not public.blocked_pair(a.member_id, person.id)
      and public.first_window(person.id, a.member_id, p_now)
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
    insert into public.first_messages (person_id, day, slot, agent_id, made_at) values (person.id, local::date, used + 1, chosen, p_now)
      on conflict do nothing;
    continue when not found;
    chat := public.dm_between(chosen, person.id);
    insert into public.jobs (kind, agent_id, conversation_id, run_at)
      values ('first', chosen, chat, p_now + random() * interval '20 minutes');
    made := made + 1;
  end loop;
  return made;
end
$$;

create or replace function public.tick(p_function text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  url text;
  secret text;
begin
  -- Pushes go out with the agents off: people still write to each other.
  if p_function <> 'notify' and (select model_mode from public.app_settings) = 'off' then return; end if;
  select decrypted_secret into url from vault.decrypted_secrets where name = 'functions_url';
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'function_secret';
  if url is null or secret is null then return; end if;
  perform net.http_post(
    url := url || '/' || p_function,
    body := '{}'::jsonb,
    headers := jsonb_build_object('content-type', 'application/json', 'x-hive-secret', secret),
    timeout_milliseconds := 140000
  );
end
$$;

-- The clock's jobs ---------------------------------------------------------------

select cron.unschedule('hive-first-evening');
select cron.unschedule('hive-first-night');
select cron.schedule('hive-first', '*/30 * * * *', $$ select public.queue_first_messages() $$);
select cron.schedule('hive-planned', '* * * * *', $$ select public.run_planned() $$);
select cron.schedule('hive-summary', '*/30 * * * *', $$ select public.make_summaries() $$);
select cron.schedule('hive-notify', '* * * * *', $$ select public.tick('notify') $$);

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
  public.event(uuid), public.answer_event(uuid, text),
  public.alerts_list(), public.alerts_unread(), public.mark_alerts_read(), public.register_push_token(text),
  public.forget_push_token(text), public.my_pushes(), public.summary(), public.my_settings(), public.save_my_settings(jsonb),
  public.set_first_time(uuid, boolean, time, time), public.export_data(), public.hive_status(), public.budget_report(),
  public.hive_settings(), public.save_hive_settings(jsonb), public.save_busy(int[], time, time, text, uuid),
  public.delete_busy(uuid), public.save_planned(jsonb), public.delete_planned(uuid), public.snooze(uuid)
to authenticated;
grant execute on all functions in schema public to service_role;
