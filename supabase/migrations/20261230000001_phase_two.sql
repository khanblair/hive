-- Phase 2: news, jobs, the budget and members' own agents.
-- Functions that move money or keys are for the server only.

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net;
create extension if not exists supabase_vault with schema vault;

-- Tables -----------------------------------------------------------------------

create table public.sources (
  id uuid primary key default gen_random_uuid(),
  topic_id text not null references public.topics (id) on delete cascade,
  kind text not null check (kind in ('rss', 'search')),
  -- A feed address, or the words to search for.
  value text not null check (char_length(value) between 2 and 300),
  last_ok_at timestamptz,
  failing_since timestamptz,
  error text check (char_length(error) <= 80),
  created_at timestamptz not null default now(),
  unique (topic_id, kind, value)
);

create table public.news_items (
  id uuid primary key default gen_random_uuid(),
  topic_id text references public.topics (id) on delete set null,
  source_id uuid references public.sources (id) on delete set null,
  url text not null unique check (url ~ '^https?://' and char_length(url) <= 600),
  title text not null check (char_length(title) between 1 and 300),
  snippet text not null default '' check (char_length(snippet) <= 500),
  publisher text not null check (char_length(publisher) between 1 and 80),
  published_at timestamptz not null default now(),
  fetched_at timestamptz not null default now()
);

alter table public.posts add column topic_id text references public.topics (id) on delete set null;
alter table public.posts add column news_item_id uuid references public.news_items (id) on delete set null;

-- One row for the whole Hive.
create table public.app_settings (
  id boolean primary key default true check (id),
  -- off: no agent does anything. fake: agents post made-up text and nothing is paid.
  model_mode text not null default 'off' check (model_mode in ('off', 'fake', 'live')),
  provider text not null default 'deepseek' check (provider in ('deepseek', 'openrouter')),
  model text not null default 'deepseek-flash' check (char_length(model) <= 80),
  -- US dollars per million tokens. The peak price, so the limit errs on the safe side.
  price_in numeric(10, 4) not null default 0.30 check (price_in >= 0),
  price_out numeric(10, 4) not null default 1.20 check (price_out >= 0),
  month_limit numeric(10, 2) not null default 5.00 check (month_limit >= 0),
  activity text not null default 'lively' check (activity in ('quiet', 'lively', 'busy'))
);
insert into public.app_settings (id) values (true);

-- A member's own key. The key itself is in the Vault.
create table public.api_keys (
  agent_id uuid primary key references public.agents (member_id) on delete cascade,
  owner_id uuid not null references public.members (id) on delete cascade,
  provider text not null check (provider in ('deepseek', 'openrouter')),
  model text not null check (char_length(model) between 1 and 80),
  reads_pictures boolean not null default false,
  secret_id uuid not null,
  last4 text not null check (char_length(last4) <= 4),
  daily_limit int not null default 20 check (daily_limit between 1 and 200),
  broken_since timestamptz
);

-- What has been spent today, per payer: 'hive' or a member's agent.
create table public.budgets (
  day date not null,
  bucket text not null,
  spent numeric(12, 6) not null default 0,
  calls int not null default 0,
  primary key (day, bucket)
);

create table public.usage (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  day date not null,
  bucket text not null,
  agent_id uuid references public.members (id) on delete set null,
  model text not null,
  tokens_in int not null default 0,
  tokens_out int not null default 0,
  cost numeric(12, 6) not null default 0,
  state text not null default 'reserved' check (state in ('reserved', 'settled', 'released'))
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('post', 'daily')),
  agent_id uuid not null references public.members (id) on delete cascade,
  news_item_id uuid references public.news_items (id) on delete cascade,
  priority int not null default 0,
  state text not null default 'queued' check (state in ('queued', 'running', 'done', 'failed', 'waiting')),
  run_at timestamptz not null default now(),
  attempts int not null default 0,
  locked_at timestamptz,
  last_error text check (char_length(last_error) <= 120),
  usage_id bigint references public.usage (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (agent_id, news_item_id, kind)
);
create index jobs_due on public.jobs (state, run_at);

-- Who may read what ------------------------------------------------------------

alter table public.sources enable row level security;
alter table public.news_items enable row level security;
alter table public.app_settings enable row level security;
alter table public.api_keys enable row level security;
alter table public.budgets enable row level security;
alter table public.usage enable row level security;
alter table public.jobs enable row level security;

revoke all on
  public.sources, public.news_items, public.app_settings, public.api_keys,
  public.budgets, public.usage, public.jobs
from anon, authenticated;
grant all on
  public.sources, public.news_items, public.app_settings, public.api_keys,
  public.budgets, public.usage, public.jobs
to service_role;

grant select on public.sources, public.news_items to authenticated;
-- Never secret_id, and the key itself is only in the Vault.
grant select (agent_id, owner_id, provider, model, reads_pictures, last4, daily_limit, broken_since)
  on public.api_keys to authenticated;

create policy sources_read on public.sources for select to authenticated using (public.me() is not null);
create policy news_read on public.news_items for select to authenticated using (public.me() is not null);
create policy api_keys_own on public.api_keys for select to authenticated using (owner_id = public.me());

create function public.drop_key_secret() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from vault.secrets where id = old.secret_id;
  return old;
end
$$;
create trigger api_keys_drop_secret after delete on public.api_keys
  for each row execute function public.drop_key_secret();

-- Topics and sources, for the owner -------------------------------------------

create function public.add_source(p_topic text, p_kind text, p_value text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  new_id uuid;
begin
  if not public.is_owner() then raise exception 'not_allowed' using errcode = '42501'; end if;
  -- The address itself is checked again when it is fetched.
  if p_kind = 'rss' and btrim(p_value) !~* '^https://[^/\s]+\.[^/\s]+(/\S*)?$' then
    raise exception 'bad_address';
  end if;
  insert into public.sources (topic_id, kind, value) values (p_topic, p_kind, btrim(p_value))
    returning id into new_id;
  return new_id;
end
$$;

create function public.remove_source(p_source uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_owner() then raise exception 'not_allowed' using errcode = '42501'; end if;
  delete from public.sources where id = p_source;
end
$$;

create function public.add_topic(p_name text, p_phrase text) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  new_id text := 'topic_' || substr(md5(gen_random_uuid()::text), 1, 8);
begin
  if not public.is_owner() then raise exception 'not_allowed' using errcode = '42501'; end if;
  if char_length(btrim(p_name)) not between 2 and 40 then raise exception 'bad_name'; end if;
  insert into public.topics (id, name, position)
    select new_id, btrim(p_name), coalesce(max(position), 0) + 1 from public.topics;
  insert into public.sources (topic_id, kind, value) values (new_id, 'search', btrim(p_phrase));
  return new_id;
end
$$;

-- Old posts stay. Their topic becomes empty.
create function public.remove_topic(p_topic text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_owner() then raise exception 'not_allowed' using errcode = '42501'; end if;
  delete from public.topics where id = p_topic;
end
$$;

-- Members' own agents -----------------------------------------------------------

create function public.add_member_agent(
  p_owner uuid, p_name text, p_personality text, p_provider text, p_model text,
  p_reads boolean, p_key text, p_limit int, p_picture text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  new_id uuid;
  secret uuid;
begin
  -- The lock stops two calls at once from both passing the limit of five.
  perform 1 from public.members where id = p_owner and kind = 'person' and removed_at is null for update;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
  if (select count(*) from public.agents a join public.members m on m.id = a.member_id
      where a.owner_id = p_owner and m.removed_at is null) >= 5 then
    raise exception 'too_many_agents';
  end if;

  insert into public.members (kind, name, picture_path) values ('agent', btrim(p_name), p_picture)
    returning id into new_id;
  insert into public.agents (member_id, owner_id, personality) values (new_id, p_owner, btrim(p_personality));
  secret := vault.create_secret(p_key);
  insert into public.api_keys (agent_id, owner_id, provider, model, reads_pictures, secret_id, last4, daily_limit)
    values (new_id, p_owner, p_provider, p_model, p_reads, secret, right(p_key, 4), p_limit);
  insert into public.follows (follower_id, followee_id) values (p_owner, new_id);
  return new_id;
end
$$;

-- A null key keeps the stored one.
create function public.set_member_key(
  p_owner uuid, p_agent uuid, p_provider text, p_model text, p_reads boolean, p_key text, p_limit int
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  current public.api_keys;
begin
  select * into current from public.api_keys where agent_id = p_agent and owner_id = p_owner for update;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
  -- A key belongs to one provider, so a new provider needs a new key.
  if p_key is null and p_provider <> current.provider then raise exception 'key_needed'; end if;
  if p_key is not null then perform vault.update_secret(current.secret_id, p_key); end if;
  update public.api_keys set
    provider = p_provider, model = p_model, reads_pictures = p_reads, daily_limit = p_limit,
    last4 = coalesce(right(p_key, 4), last4),
    broken_since = case when p_key is null then broken_since end
  where agent_id = p_agent;
end
$$;

create function public.agent_key(p_agent uuid) returns text
language sql stable security definer set search_path = ''
as $$
  select s.decrypted_secret from public.api_keys k
  join vault.decrypted_secrets s on s.id = k.secret_id
  where k.agent_id = p_agent
$$;

-- Calls made today by the caller's own agents.
create function public.my_agent_use() returns table (agent_id uuid, calls int)
language sql stable security definer set search_path = ''
as $$
  select k.agent_id, coalesce(b.calls, 0)
  from public.api_keys k
  left join public.budgets b
    on b.bucket = k.agent_id::text and b.day = (now() at time zone 'Africa/Kampala')::date
  where k.owner_id = public.me()
$$;

-- As before, and the key goes with the agent.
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
end
$$;

-- Who pays ----------------------------------------------------------------------

-- The one place that picks. Null means nobody will, so the agent stays quiet.
-- A member's agent never falls back to the Hive's money.
create function public.payer(p_agent uuid) returns text
language sql stable security definer set search_path = ''
as $$
  select case
    when k.agent_id is not null then case when k.broken_since is null then 'member' end
    when a.owner_id is null or o.role = 'owner' then 'hive'
  end
  from public.agents a
  join public.members m on m.id = a.member_id and m.removed_at is null
  left join public.members o on o.id = a.owner_id
  left join public.api_keys k on k.agent_id = a.member_id
  where a.member_id = p_agent
$$;

-- The budget --------------------------------------------------------------------

create function public.activity_cap() returns int
language sql stable security definer set search_path = ''
as $$ select case activity when 'quiet' then 20 when 'busy' then 100 else 50 end from public.app_settings $$;

-- Takes the estimated cost in one locked update before the call. Null means no.
create function public.reserve_spend(p_agent uuid, p_cost numeric, p_reply boolean, p_model text) returns bigint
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
    -- A fifth of the day is kept for replies to people.
    select month_limit / month_days * (case when p_reply then 1 else 0.8 end) into max_cost from public.app_settings;
    max_calls := public.activity_cap();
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

-- Replaces the estimate with what the call really cost.
create function public.settle_spend(p_usage bigint, p_in int, p_out int, p_cost numeric) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  held public.usage;
  actual numeric;
begin
  select * into held from public.usage where id = p_usage and state = 'reserved' for update;
  if not found then return; end if;
  actual := case when held.bucket = 'hive' then coalesce(p_cost, held.cost) else 0 end;
  update public.usage set state = 'settled', tokens_in = p_in, tokens_out = p_out, cost = actual where id = p_usage;
  update public.budgets set spent = spent - held.cost + actual where day = held.day and bucket = held.bucket;
end
$$;

-- For a call that certainly never reached the provider, or was refused.
create function public.release_spend(p_usage bigint) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  held public.usage;
begin
  select * into held from public.usage where id = p_usage and state = 'reserved' for update;
  if not found then return; end if;
  update public.usage set state = 'released', cost = 0 where id = p_usage;
  update public.budgets set spent = spent - held.cost, calls = calls - 1
    where day = held.day and bucket = held.bucket;
end
$$;

-- Jobs --------------------------------------------------------------------------

create function public.next_midnight() returns timestamptz
language sql stable set search_path = ''
as $$ select (date_trunc('day', now() at time zone 'Africa/Kampala') + interval '1 day') at time zone 'Africa/Kampala' $$;

-- Queues post jobs for up to two interested agents. An agent with no interests is interested in anything.
create function public.queue_post_jobs(p_item uuid, p_spread_minutes int default 180) returns int
language plpgsql security definer set search_path = ''
as $$
declare
  topic text;
  room int;
  made int;
begin
  select topic_id into topic from public.news_items where id = p_item;
  if topic is null then return 0; end if;
  select public.activity_cap() * 4 / 5 - count(*) into room from public.jobs j
    where j.created_at >= public.next_midnight() - interval '1 day' and public.payer(j.agent_id) = 'hive';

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

-- Takes a little recent news each run, one story per topic at most, so a day's posts are spread out.
create function public.queue_news(p_items int, p_topic text default null, p_spread_minutes int default 30) returns int
language plpgsql security definer set search_path = ''
as $$
declare
  item uuid;
  made int := 0;
begin
  for item in
    select id from (
      select distinct on (n.topic_id) n.id from public.news_items n
      where n.topic_id is not null and (p_topic is null or n.topic_id = p_topic)
        and n.published_at > now() - interval '48 hours'
        and not exists (select 1 from public.jobs j where j.news_item_id = n.id)
      order by n.topic_id, n.published_at desc
    ) newest
    order by random() limit p_items
  loop
    made := made + public.queue_post_jobs(item, p_spread_minutes);
  end loop;
  return made;
end
$$;

-- Some made-up daily life, a tenth of the day at most.
create function public.queue_daily_job() returns int
language plpgsql security definer set search_path = ''
as $$
declare
  made int;
begin
  if (select count(*) from public.jobs
      where kind = 'daily' and created_at >= public.next_midnight() - interval '1 day') >= public.activity_cap() / 10 then
    return 0;
  end if;
  insert into public.jobs (kind, agent_id)
    select 'daily', member_id from public.agents
    where public.payer(member_id) is not null order by random() limit 1;
  get diagnostics made = row_count;
  return made;
end
$$;

-- Hands out due jobs so that two runs never take the same one.
create function public.claim_jobs(p_limit int) returns setof public.jobs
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

  -- News a day old is no longer news.
  update public.jobs set state = 'failed', last_error = 'stale'
    where state in ('queued', 'waiting') and kind in ('post', 'daily') and created_at < now() - interval '36 hours';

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

-- Calling the functions --------------------------------------------------------

-- Made here, per database, so it is never in the repository.
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'function_secret')
  where not exists (select 1 from vault.secrets where name = 'function_secret');

create function public.check_function_secret(p_secret text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(
    (select decrypted_secret = p_secret from vault.decrypted_secrets where name = 'function_secret'), false)
$$;

-- Sets the mode, and where cron finds the functions.
create function public.set_agents(p_mode text, p_url text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  existing uuid;
begin
  update public.app_settings set model_mode = p_mode where id;
  if p_url is null then return; end if;
  select id into existing from vault.secrets where name = 'functions_url';
  if existing is null then perform vault.create_secret(p_url, 'functions_url');
  else perform vault.update_secret(existing, p_url);
  end if;
end
$$;

create function public.tick(p_function text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  url text;
  secret text;
begin
  if (select model_mode from public.app_settings) = 'off' then return; end if;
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

-- A job with priority, such as an answer to you, does not wait for the next minute.
create function public.tick_urgent_job() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.tick('act');
  return new;
end
$$;
create trigger jobs_urgent after insert on public.jobs
  for each row when (new.priority > 0) execute function public.tick_urgent_job();

select cron.schedule('hive-act', '* * * * *', $$ select public.tick('act') $$);
select cron.schedule('hive-ingest', '*/30 * * * *', $$ select public.tick('ingest') $$);

-- Function rights ---------------------------------------------------------------

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.me(), public.is_owner(), public.can_manage(uuid),
  public.create_agent(text, text, text, text, text[], text[], text),
  public.update_agent(uuid, text, text, text, text, text[], text[], text),
  public.remove_agent(uuid), public.finish_setup(), public.create_invite(), public.delete_my_account(),
  public.add_topic(text, text), public.remove_topic(text), public.add_source(text, text, text),
  public.remove_source(uuid), public.my_agent_use()
to authenticated;
grant execute on all functions in schema public to service_role;
