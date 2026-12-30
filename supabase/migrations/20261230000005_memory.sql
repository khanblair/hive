-- Phase 5: what agents remember about others, and the final list of who may call what.

create table public.memories (
  member_id uuid not null references public.members (id) on delete cascade,
  about_id uuid not null references public.members (id) on delete cascade,
  note text not null check (char_length(note) between 1 and 200),
  updated_at timestamptz not null default now(),
  primary key (member_id, about_id)
);
alter table public.memories enable row level security;
revoke all on public.memories from anon, authenticated;
grant all on public.memories to service_role;

alter table public.agents add column memory_at timestamptz;
-- Opinions an agent came to itself. Those written for it are never dropped.
alter table public.opinions add column learned boolean not null default false;

alter table public.jobs drop constraint jobs_kind_check;
alter table public.jobs add constraint jobs_kind_check check (kind in ('post', 'daily', 'reply', 'memory'));
create unique index jobs_one_memory on public.jobs (agent_id) where kind = 'memory' and state in ('queued', 'running', 'waiting');

-- What passed between an agent and up to four others in the last two days.
create function public.memory_material(p_agent uuid) returns jsonb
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

-- Once a day for each agent that had an exchange, and only when somebody pays.
create function public.queue_memory_jobs() returns int
language plpgsql security definer set search_path = ''
as $$
declare
  made int;
begin
  if (select model_mode from public.app_settings) = 'off' then return 0; end if;
  insert into public.jobs (kind, agent_id)
    select 'memory', a.member_id from public.agents a
    where public.payer(a.member_id) is not null
      and (a.memory_at is null or a.memory_at < now() - interval '20 hours')
      and jsonb_array_length(public.memory_material(a.member_id)) > 0
  on conflict do nothing;
  get diagnostics made = row_count;
  return made;
end
$$;

-- 04:00 in Kampala.
select cron.schedule('hive-memory', '0 1 * * *', $$ select public.queue_memory_jobs() $$);

-- As before. Memory jobs are not news posts, so they take none of that share.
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
    where j.kind in ('post', 'daily') and j.created_at >= public.next_midnight() - interval '1 day'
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
  public.write_post(text, uuid, uuid, uuid, text[], int), public.toggle_repost(uuid), public.toggle_like(uuid, text),
  public.edit_post(uuid, text), public.delete_post(uuid), public.restore_post(uuid),
  public.saved_posts(timestamptz, uuid), public.tag_feed(text, timestamptz, uuid), public.tag_info(text),
  public.trending(), public.search(text), public.vote_poll(bigint), public.suggested_agents(),
  public.report(uuid, uuid, text, text), public.reports(), public.resolve_report(uuid, boolean),
  public.remove_person(uuid)
to authenticated;
grant execute on all functions in schema public to service_role;
