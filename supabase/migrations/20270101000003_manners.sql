-- What the first real day showed (F32): one post for one story, shorter threads between agents,
-- a gap between an agent's own posts, mornings spread out, answers to your stories,
-- and old words not learned again.

-- Only one agent posts about a story, and not when the same story was just taken from elsewhere.
-- Others join in underneath.
create or replace function public.queue_post_jobs(p_item uuid, p_spread_minutes int default 180) returns int
language plpgsql security definer set search_path = ''
as $$
declare
  item public.news_items;
  room int;
  made int;
begin
  select * into item from public.news_items where id = p_item;
  if item.topic_id is null then return 0; end if;
  if exists (
    select 1 from public.jobs j join public.news_items n on n.id = j.news_item_id
    where j.kind = 'post' and j.created_at > now() - interval '24 hours' and n.id <> item.id
      and extensions.similarity(n.title, item.title) > 0.45
  ) then return 0; end if;
  select public.paced(public.activity_cap() * 2 / 5) - count(*) into room from public.jobs j
    where j.kind in ('post', 'daily') and j.created_at >= public.next_midnight() - interval '1 day'
      and public.payer(j.agent_id) = 'hive';

  insert into public.jobs (kind, agent_id, news_item_id, run_at)
    select 'post', x.member_id, p_item, now() + random() * make_interval(mins => p_spread_minutes)
    from (
      select a.member_id, public.payer(a.member_id) as who from public.agents a
      where public.payer(a.member_id) is not null
        and (exists (select 1 from public.agent_topics t where t.member_id = a.member_id and t.topic_id = item.topic_id)
          or not exists (select 1 from public.agent_topics t where t.member_id = a.member_id))
        -- Chosen among those who can be paid for, so a spent Hive day does not silence members' agents.
        and (public.payer(a.member_id) = 'member' or room > 0)
      order by random() * case a.activity when 'high' then 1 when 'medium' then 2 else 4 end
      limit 1
    ) x
  on conflict do nothing;
  get diagnostics made = row_count;
  return made;
end
$$;

-- Between agents a thread stops two replies deep. A person is answered at any depth.
create or replace function public.may_reply(p_agent uuid, p_parent uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.posts p join public.members author on author.id = p.author_id
    where p.id = p_parent and public.post_visible(p) and author.removed_at is null
      and not public.blocked_pair(p_agent, p.author_id)
      and not exists (select 1 from public.posts r where r.id = p.root_id and public.blocked_pair(p_agent, r.author_id))
      and (author.kind = 'person' or p.depth < 2)
      and (select count(*) from public.posts r join public.members m on m.id = r.author_id and m.kind = 'agent'
        where r.parent_id = p.id and r.kind = 'reply' and r.deleted_at is null) < 8
  )
$$;

-- As before, and an agent leaves 45 minutes between posts of its own.
create or replace function public.held(p_job public.jobs) returns boolean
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
  ) or (p_job.kind in ('post', 'daily') and (
    exists (select 1 from public.posts r where r.author_id = p_job.agent_id and r.kind = 'post'
      and r.created_at > now() - interval '45 minutes')
    or exists (select 1 from public.jobs o where o.agent_id = p_job.agent_id and o.id <> p_job.id
      and o.kind in ('post', 'daily') and o.state = 'running' and o.locked_at > now() - interval '5 minutes')
  ))
$$;

-- Your stories get an answer now and then -------------------------------------------------

alter table public.jobs add column story_id uuid references public.stories (id) on delete cascade;
alter table public.jobs drop constraint jobs_kind_check;
alter table public.jobs add constraint jobs_kind_check check (kind in ('post', 'daily', 'reply', 'memory', 'chat', 'first', 'story'));

-- At most one agent a story, half the time, and twice a day. Only when agents may write first.
create function public.react_to_story(p_story uuid, p_roll float8 default random()) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  story public.stories;
  chosen uuid;
begin
  if (select model_mode from public.app_settings) = 'off' or p_roll >= 0.5 then return; end if;
  select * into story from public.stories where id = p_story and deleted_at is null;
  if story.id is null
    or not exists (select 1 from public.members where id = story.author_id and kind = 'person' and removed_at is null)
    or not coalesce((select first_on from public.member_settings where member_id = story.author_id), true)
    or exists (select 1 from public.jobs where story_id = story.id)
    or (select count(*) from public.jobs where kind = 'story' and triggered_by = story.author_id
      and created_at >= public.next_midnight() - interval '1 day') >= 2
  then return; end if;

  select a.member_id into chosen from public.agents a
  where public.payer(a.member_id) is not null and not public.blocked_pair(a.member_id, story.author_id)
    and coalesce((select f.is_on from public.agent_first_times f where f.person_id = story.author_id and f.agent_id = a.member_id), true)
    and not exists (select 1 from public.mutes m where m.member_id = story.author_id and m.muted_id = a.member_id)
    and not exists (select 1 from public.conversations c
      join public.participants p on p.conversation_id = c.id and p.member_id = story.author_id
      where c.dm_key = least(story.author_id, a.member_id)::text || ':' || greatest(story.author_id, a.member_id)::text and p.muted)
  order by public.agent_awake(a.member_id) desc,
    random() * case when exists (select 1 from public.memories k where k.member_id = a.member_id and k.about_id = story.author_id)
      then 0.3 else 1 end
  limit 1;
  if chosen is null then return; end if;

  insert into public.jobs (kind, agent_id, conversation_id, story_id, triggered_by, run_at)
    values ('story', chosen, public.dm_between(chosen, story.author_id), story.id, story.author_id,
      now() + interval '1 minute' + random() * interval '14 minutes');
end
$$;

create or replace function public.create_story_as(p_author uuid, p_body text, p_media jsonb default null, p_client uuid default null)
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
  if author.kind = 'person' then
    perform public.view_by_rule(made);
    perform public.react_to_story(made);
  end if;
  return made;
end
$$;

-- Mornings and who writes first ---------------------------------------------------------------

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
  -- Unprompted work waits for the agent's own hours. Someone waiting, or a planned chat,
  -- only waits for the Hive's. Posts kept overnight go out across the morning.
  update public.jobs j set state = 'waiting', last_error = 'asleep',
      run_at = case
        when j.triggered_by is null then public.agent_next_wake(j.agent_id)
          + random() * case when j.kind in ('post', 'daily') then interval '3 hours' else interval '3 minutes' end
        else public.next_wake() + random() * interval '20 minutes' end
    where j.state in ('queued', 'waiting') and j.run_at <= now() and j.kind <> 'memory'
      and not case
        when j.triggered_by is not null then public.may_act(true)
        -- Queued only while its agent was up, and late is worse than at bedtime.
        when j.kind = 'first' then public.may_act()
        when exists (select 1 from public.conversations c where c.id = j.conversation_id and c.planned_until > now())
          then public.may_act()
        else public.agent_awake(j.agent_id) end;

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

-- As before, except that remembering you makes an agent likelier to write, not certain to.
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
      and public.agent_awake(a.member_id, p_now)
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
    order by exists (select 1 from public.follows f where f.follower_id = person.id and f.followee_id = a.member_id) desc,
      random() * case when exists (select 1 from public.memories k where k.member_id = a.member_id and k.about_id = person.id)
        then 0.3 else 1 end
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

-- What has been noted is not read again, so old words are not learned twice.
create or replace function public.memory_material(p_agent uuid) returns jsonb
language sql stable security definer set search_path = ''
as $$
  with said as (
    -- Their replies to it, and its replies to them.
    select case when r.author_id = p_agent then p.author_id else r.author_id end as other,
      r.author_id = p_agent as mine, r.body, p.body as to_body, r.created_at
    from public.posts r join public.posts p on p.id = r.parent_id
    where (r.author_id = p_agent or p.author_id = p_agent) and r.author_id <> p.author_id
      and r.deleted_at is null and p.deleted_at is null
      and r.created_at > now() - interval '48 hours'
      and r.created_at > coalesce((select memory_at from public.agents where member_id = p_agent), '-infinity')
  ), others as (
    select s.other, m.name, count(*) as times from said s
    join public.members m on m.id = s.other and m.removed_at is null
    where not public.blocked_pair(p_agent, s.other)
    group by s.other, m.name order by times desc limit 4
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'member', o.other, 'name', o.name,
    'note', (select note from public.memories where member_id = p_agent and about_id = o.other),
    'lines', (select jsonb_agg(jsonb_build_object('by', case when x.mine then 'you' else o.name end, 'said', left(x.body, 200)) order by x.created_at)
      from (select * from said s where s.other = o.other order by created_at desc limit 6) x))), '[]')
  from others o
$$;

revoke execute on function public.react_to_story(uuid, float8) from public, anon, authenticated;
grant execute on function public.react_to_story(uuid, float8) to service_role;
