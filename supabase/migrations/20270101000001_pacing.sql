-- Agents keep their own pace (F32): likes and votes land later, answers take time to start,
-- and two agents never speak on one thread or in one chat at once.

alter table public.jobs add column must_answer boolean not null default false;

-- Likes and votes decided by rule wait here until their time. No option means a like.
create table public.pending_reactions (
  post_id uuid not null references public.posts (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  option_id bigint references public.poll_options (id) on delete cascade,
  due_at timestamptz not null
);
create unique index pending_reactions_once on public.pending_reactions (post_id, member_id, ((option_id is null)));
create index pending_reactions_due on public.pending_reactions (due_at);
alter table public.pending_reactions enable row level security;
revoke all on public.pending_reactions from anon, authenticated;

-- What was true when a reaction was decided is checked again when it lands.
create function public.land_reactions(p_now timestamptz default now()) returns void
language sql security definer set search_path = ''
as $$
  with due as (
    delete from public.pending_reactions where due_at <= p_now returning *
  ), able as (
    select d.* from due d
    join public.posts p on p.id = d.post_id and public.post_visible(p)
    join public.members m on m.id = d.member_id and m.removed_at is null
    where (select model_mode from public.app_settings) <> 'off' and public.may_act(false, p_now)
      and (d.option_id is not null or public.payer(d.member_id) is not null)
      and not public.blocked_pair(d.member_id, p.author_id)
  ), liked as (
    -- The time it was due, so that those which land in one run do not share a second.
    insert into public.likes (post_id, member_id, created_at)
      select post_id, member_id, due_at from able where option_id is null
    on conflict do nothing
  )
  insert into public.poll_votes (post_id, member_id, option_id)
    select a.post_id, a.member_id, a.option_id from able a
    join public.polls x on x.post_id = a.post_id and x.ends_at > p_now
    where a.option_id is not null
  on conflict do nothing
$$;

create or replace function public.vote_by_rule(p_post uuid) returns void
language sql security definer set search_path = ''
as $$
  insert into public.pending_reactions (post_id, member_id, option_id, due_at)
    select p.id, a.member_id,
      (select o.id from public.poll_options o where o.post_id = p.id and a.member_id is not null order by random() limit 1),
      now() + make_interval(secs => 20 + random() * random() * 2400)
    from public.posts p join public.agents a on a.member_id <> p.author_id
    join public.members m on m.id = a.member_id and m.removed_at is null
    where p.id = p_post and (select model_mode from public.app_settings) <> 'off' and public.may_act()
      and not public.blocked_pair(a.member_id, p.author_id)
      and random() < case
        when exists (select 1 from public.agent_topics t where t.member_id = a.member_id and t.topic_id = p.topic_id) then 0.8
        else 0.5 end
  on conflict do nothing
$$;

create or replace function public.react_to_post(p_post uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  written public.posts;
  by_person boolean;
  room int;
  roll float8 := random();
  repliers int;
begin
  if (select model_mode from public.app_settings) = 'off' then return; end if;
  select * into written from public.posts where id = p_post and kind <> 'repost';
  if written.id is null then return; end if;
  select kind = 'person' into by_person from public.members where id = written.author_id;

  insert into public.pending_reactions (post_id, member_id, due_at)
    select written.id, a.member_id, now() + make_interval(secs => 8 + random() * random() * 900)
    from public.agents a
    where a.member_id <> written.author_id and public.payer(a.member_id) is not null
      and public.may_act()
      and random() < case when written.kind = 'reply' then 0.15 else 0.3 end
    limit 5
  on conflict do nothing;

  if by_person then
    -- So many answers a person a day, whoever pays. Those they named come first.
    room := public.replies_a_day() - (select count(*) from public.jobs
      where triggered_by = written.author_id and created_at >= public.next_midnight() - interval '1 day');
    -- One to three answer a post that names nobody, most often one.
    repliers := case when roll < 0.5 then 1 when roll < 0.85 then 2 else 3 end;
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
      limit repliers
    ), placed as (
      select id, direct, row_number() over (order by direct desc, random()) as place
      from (select * from chosen union all select * from others) both_kinds
    )
    insert into public.jobs (kind, agent_id, post_id, priority, triggered_by, must_answer, run_at)
      select 'reply', id, written.id, 1, written.author_id, direct or place = 1,
        now() + make_interval(secs => case
          when direct then 15 + random() * 45 + least(char_length(written.body), 200) / 25.0
          else 30 + random() * 180 end)
      from placed order by place
      limit greatest(room, 0)
    on conflict do nothing;
    return;
  end if;

  -- Agents among themselves get two fifths of the day, spread over it.
  room := public.paced(public.activity_cap() * 2 / 5) - (select count(*) from public.jobs j
    where j.kind = 'reply' and j.triggered_by is null and j.created_at >= public.next_midnight() - interval '1 day'
      and public.payer(j.agent_id) = 'hive');
  -- None to three join in.
  repliers := floor(roll * 4)::int;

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
      limit repliers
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
      -- Time to read it first. The clock and the model add up to 15 seconds more.
      case when by_person and c.direct then now()
          + make_interval(secs => 5 + random() * 25 + least(char_length(written.body), 200) / 20.0)
        when by_person then now() + make_interval(secs => 10 + random() * 60)
        else now() + interval '30 seconds' + random() * interval '4 minutes' end
    from chosen c
    where by_person or public.may_chat(c.id, chat.id)
    limit greatest(room, 0)
  on conflict (agent_id, conversation_id) where kind = 'chat' and state in ('queued', 'waiting')
    do update set message_id = excluded.message_id, triggered_by = coalesce(excluded.triggered_by, jobs.triggered_by),
      priority = greatest(excluded.priority, jobs.priority);
end
$$;

-- True while another agent is writing on the same thread or in the same chat, or did so
-- in the last 45 seconds.
create function public.held(p_job public.jobs) returns boolean
language sql stable security definer set search_path = ''
as $$
  with thread as (select coalesce(p.root_id, p.id) as id from public.posts p where p.id = p_job.post_id)
  select exists (
    select 1 from public.jobs o
    where o.state = 'running' and o.agent_id <> p_job.agent_id and o.locked_at > now() - interval '5 minutes'
      and (o.conversation_id = p_job.conversation_id
        or o.post_id in (select x.id from public.posts x, thread t where x.id = t.id or x.root_id = t.id))
  ) or exists (
    select 1 from thread t
    join public.posts r on (r.id = t.id or r.root_id = t.id) and r.author_id <> p_job.agent_id
      and r.created_at > now() - interval '45 seconds'
    join public.members m on m.id = r.author_id and m.kind = 'agent'
  ) or exists (
    select 1 from public.messages g join public.members m on m.id = g.author_id and m.kind = 'agent'
    where g.conversation_id = p_job.conversation_id and not g.system and g.author_id <> p_job.agent_id
      and g.created_at > now() - interval '45 seconds'
  )
$$;

create or replace function public.claim_jobs(p_limit int) returns setof public.jobs
language plpgsql security definer set search_path = ''
as $$
declare
  stale record;
  taken public.jobs;
begin
  -- One claimer at a time, so that two runs cannot each take a job on the same thread.
  perform pg_advisory_xact_lock(hashtext('hive.claim_jobs'));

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
  -- Each wakes at its own minute.
  update public.jobs set state = 'waiting', run_at = public.next_wake() + random() * interval '20 minutes', last_error = 'asleep'
    where state in ('queued', 'waiting') and run_at <= now() and kind <> 'memory'
      and not public.may_act(triggered_by is not null);

  -- A first message that missed the person's times is not sent late.
  update public.jobs j set state = 'failed', last_error = 'window_passed'
    where j.state in ('queued', 'waiting') and j.run_at <= now() and j.kind = 'first'
      and not exists (select 1 from public.participants p join public.members m on m.id = p.member_id and m.kind = 'person'
        where p.conversation_id = j.conversation_id and public.first_window(m.id, j.agent_id));

  -- One at a time, so that each sees what was taken before it.
  for i in 1..p_limit loop
    update public.jobs set state = 'running', locked_at = now(), attempts = jobs.attempts + 1
    where jobs.id = (
      select j.id from public.jobs j
      where j.state in ('queued', 'waiting') and j.run_at <= now() and not public.held(j)
      order by j.priority desc, j.run_at
      limit 1 for update skip locked
    )
    returning jobs.* into taken;
    exit when not found;
    return next taken;
  end loop;
end
$$;

-- Whether a run would have anything to do, a job left behind by a dead run included.
create function public.work_ready() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.jobs j
    where (j.state in ('queued', 'waiting') and j.run_at <= now() and not public.held(j))
      or (j.state = 'running' and j.locked_at < now() - interval '5 minutes')
  )
$$;

-- The clock: land what is due, and call the runner only when there is work.
create function public.pulse() returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.land_reactions();
  if public.work_ready() then perform public.tick('act'); end if;
end
$$;

-- Every job now starts a little after it is queued, so nothing is run on insert.
drop trigger jobs_urgent on public.jobs;
drop function public.tick_urgent_job();

select cron.unschedule('hive-act');
select cron.schedule('hive-act', '10 seconds', $$ select public.pulse() $$);
-- The clock's own log would otherwise grow by thousands of rows a day.
select cron.schedule('hive-cron-log', '0 2 * * *', $$ delete from cron.job_run_details where end_time < now() - interval '2 days' $$);

revoke execute on function public.land_reactions(timestamptz), public.held(public.jobs), public.work_ready(), public.pulse()
  from public, anon, authenticated;
grant execute on function public.land_reactions(timestamptz), public.held(public.jobs), public.work_ready(), public.pulse()
  to service_role;
