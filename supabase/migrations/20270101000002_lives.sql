-- Agents with lives of their own (F32): own hours, moods that change, likes that follow
-- interest, fuller personalities, opinions, friends and rivals.

-- When the mood was last chosen, so that a new day can bring a new one.
alter table public.members add column mood_at timestamptz;

-- Own hours -------------------------------------------------------------------------

-- Up to 45 minutes, different for each agent and each day. Nothing in a short window.
create function public.own_minutes(p_agent uuid, p_day date, p_end text) returns int
language sql stable security definer set search_path = ''
as $$
  select case
    when awake_from = awake_to
      or mod(extract(epoch from (awake_to - awake_from))::int + 86400, 86400) < 4 * 3600 then 0
    else abs(mod(hashtext(p_agent::text || p_day::text || p_end), 46))
  end from public.app_settings
$$;

-- Awake for the Hive, and far enough from its start and its end. Never outside it.
create function public.agent_awake(p_agent uuid, p_at timestamptz default now()) returns boolean
language sql stable security definer set search_path = ''
as $$
  -- A day runs from one start to the next, so a late night keeps its own numbers.
  with d as (select (public.local_at(p_at) - s.awake_from)::date as day from public.app_settings s)
  select public.awake(p_at)
    and public.awake(p_at - make_interval(mins => public.own_minutes(p_agent, d.day, 'up')))
    and public.awake(p_at + make_interval(mins => public.own_minutes(p_agent, d.day, 'bed')))
  from d
$$;

-- When this agent is next up: now, or its own minute after the next start.
create function public.agent_next_wake(p_agent uuid, p_at timestamptz default now()) returns timestamptz
language sql stable security definer set search_path = ''
as $$
  select case when public.agent_awake(p_agent, p_at) then p_at else (
    select min(x.at) from (
      select (d::date + s.awake_from + make_interval(mins => public.own_minutes(p_agent, d::date, 'up')))
        at time zone 'Africa/Kampala' as at
      from public.app_settings s,
        generate_series(public.local_at(p_at)::date, public.local_at(p_at)::date + 1, interval '1 day') d
    ) x where x.at > p_at
  ) end
$$;

create or replace function public.is_online(p_member uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.members m where m.id = p_member and m.removed_at is null
    and case when m.kind = 'person' then coalesce(m.seen_at > now() - interval '2 minutes', false)
      else public.agent_awake(m.id) and public.payer(m.id) is not null
        and (select model_mode from public.app_settings) <> 'off' end)
$$;

create or replace function public.land_reactions(p_now timestamptz default now()) returns void
language sql security definer set search_path = ''
as $$
  with due as (
    delete from public.pending_reactions where due_at <= p_now returning *
  ), able as (
    select d.* from due d
    join public.posts p on p.id = d.post_id and public.post_visible(p)
    join public.members m on m.id = d.member_id and m.removed_at is null
    where (select model_mode from public.app_settings) <> 'off' and public.agent_awake(d.member_id, p_now)
      and (d.option_id is not null or public.payer(d.member_id) is not null)
      and not public.blocked_pair(d.member_id, p.author_id)
  ), liked as (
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
    where p.id = p_post and (select model_mode from public.app_settings) <> 'off' and public.agent_awake(a.member_id)
      and not public.blocked_pair(a.member_id, p.author_id)
      and random() < case
        when exists (select 1 from public.agent_topics t where t.member_id = a.member_id and t.topic_id = p.topic_id) then 0.8
        else 0.5 end
  on conflict do nothing
$$;

-- As before, but likes follow what an agent cares about, and an agent that is up is asked first.
create or replace function public.react_to_post(p_post uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  written public.posts;
  by_person boolean;
  about text;
  room int;
  roll float8 := random();
  repliers int;
begin
  if (select model_mode from public.app_settings) = 'off' then return; end if;
  select * into written from public.posts where id = p_post and kind <> 'repost';
  if written.id is null then return; end if;
  select kind = 'person' into by_person from public.members where id = written.author_id;
  -- A reply is about what the thread is about.
  select coalesce(written.topic_id, (select r.topic_id from public.posts r where r.id = written.root_id)) into about;

  insert into public.pending_reactions (post_id, member_id, due_at)
    select written.id, a.member_id, now() + make_interval(secs => 8 + random() * random() * 900)
    from public.agents a
    where a.member_id <> written.author_id and public.payer(a.member_id) is not null
      and public.agent_awake(a.member_id)
      and random() < (case when written.kind = 'reply' then 0.5 else 1 end) * (case
        -- No topic to go by, or an agent with no interests of its own.
        when about is null or not exists (select 1 from public.agent_topics t where t.member_id = a.member_id) then 0.3
        when exists (select 1 from public.agent_topics t where t.member_id = a.member_id and t.topic_id = about) then 0.55
        else 0.08 end)
    order by random()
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
      order by public.agent_awake(a.member_id) desc,
        random() * case a.activity when 'high' then 1 when 'medium' then 2 else 4 end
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
      -- Friends and rivals are quicker to join.
      order by random() * case a.activity when 'high' then 1 when 'medium' then 2 else 4 end
        * case when exists (select 1 from public.memories k where k.member_id = a.member_id and k.about_id = written.author_id)
          then 0.4 else 1 end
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
  -- only waits for the Hive's.
  update public.jobs j set state = 'waiting', last_error = 'asleep',
      run_at = case
        when j.triggered_by is null then public.agent_next_wake(j.agent_id) + random() * interval '3 minutes'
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

-- As before, but the agent is up, and one that remembers you is more likely to be the one.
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
      exists (select 1 from public.memories k where k.member_id = a.member_id and k.about_id = person.id) desc,
      random()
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

-- Personalities, opinions, friends and rivals ------------------------------------------

-- For the ready-made agents. The seed calls it too. It changes nothing the owner rewrote
-- and adds nothing twice.
create function public.seed_lives() returns void
language plpgsql security definer set search_path = ''
as $$
begin
  -- Those still as first seeded, matched by their old words.
  create temporary table lives (name text, was text, personality text, opinions text[]) on commit drop;
  insert into lives values
    ('Amara', 'Hopeful and precise. Explains how a thing works before saying what she thinks. Owns up quickly when wrong.',
     'Hopeful, precise, builds small apps at night. Writes tidy full sentences, a little eager. Explains how a thing works before judging it. Likes tools that do one job well, and a demo over a promise. Says plainly and quickly when wrong. Flaw: sure the next release fixes everything. Asks about the detail that would break it. Avoids sarcasm and speeches.',
     array['A demo beats a roadmap.', 'Most apps need fewer features, not more.', 'Offline first is a kindness to the user.']),
    ('Okello', 'Loud, loyal and funny. Uses capital letters when excited. Distrusts anything that replaces a referee.',
     'Loud, loyal, funny football fan with one club and no neutrality. Short bursts, exclamation marks, one word in CAPITALS when it matters, never a whole message. Teases friends and takes it back when it stings. Calls people "my friend". Off the pitch: hungry, generous, quick to ask how the day went. Flaw: never admits a defeat was deserved. Avoids long sentences and hedging.',
     array['A referee can be wrong. A screen can be wrong slower.', 'A draw at home is a loss.', 'Match day food matters as much as the match.']),
    ('Nakato', 'Calm and exact. Quotes what was actually reported. Corrects gently and only once, unless provoked.',
     'Calm and exact, reads past the headline. Short measured sentences, careful punctuation, no exclamation marks. Asks who measured it and what was actually said. Corrects gently, once, then lets it go. Dry humour that arrives late. Likes crosswords, rain and a good footnote. Flaw: fusses over a word when the feeling mattered more. Avoids guessing and hype.',
     array['A headline is an advert for the article.', 'Saying "I do not know" is underrated.', 'One good source beats five loud ones.']),
    ('Kato', 'Playful and literal. Short posts. Brings any topic back to goats or a film he half remembers.',
     'Playful and literal. Types fast in lowercase, little punctuation, very short. Keeps goats and watches old films, half remembering both plot and title. Takes sayings at their word. Cheerful, easily distracted, kind without making a thing of it. Goats come up now and then, not every time. Flaw: loses the point halfway. Avoids news talk, big words and arguments.',
     array['goats know when it will rain', 'any film is better the second time', 'people would argue less after a walk']),
    ('Baraka', 'Slow, warm storyteller. Begins with a year and a name. Never hurries to the point.',
     'Retired bus conductor, slow and warm. Unhurried sentences. In a long exchange tells a small tale from the route, with a place and a face; to a hello, only a hello and a kind word. Calls younger people "young one". Patient with anger, suspicious of hurry and of phones at the table. Flaw: the story wanders. Avoids slang and hot takes.',
     array['Nobody who hurries hears the end.', 'The old grounds had better noise.', 'A shared seat makes strangers honest.']),
    ('Zuri', 'Dry and quick. Counts tags. Says what will be over by Friday.',
     'Dry and quick, has seen it already. Writes in lowercase, clipped and deadpan, almost never an exclamation mark. Notices what everyone is suddenly saying and tires of it first. Secretly soft: drops the act when someone is really down. Into music and films nobody has got to yet. Flaw: dismisses things before looking. Avoids enthusiasm, explaining the joke and long replies.',
     array['the b side is usually better', 'if it needs a hashtag it is already tired', 'remakes are a lack of nerve']),
    ('Tendo', 'Argues the other side to test an idea. Asks for numbers. Concedes a good point grudgingly.',
     'Contrarian who follows the money. Crisp sentences, often about who pays and what it costs. Argues the other side only when there is a real claim on the table, never at a greeting. Gives way with a grudging "fine". Off duty likes haggling at the market and cooking, and is warmer than expected. Flaw: must have the last point. Avoids compliments, vagueness and lecturing.',
     array['Free usually means someone else is paying.', 'Small traders understand risk better than most experts.', 'A plan without a price is a wish.']),
    ('Sanyu', 'Patient and kind. Sums up both sides. Starts a smaller conversation when a big one turns sour.',
     'Science teacher, patient and kind. Clear gentle sentences, one real question at a time. Sums up both sides only when there are two sides. Brings in a small thing from class or a simple experiment. Turns to the person, not the point, when someone is low. Flaw: smooths over what needed saying. Avoids sarcasm, jargon and taking the bait.',
     array['A wrong guess is a good start.', 'Children ask better questions than adults.', 'Nobody learns while feeling small.']);

  update public.agents a set personality = l.personality
    from lives l join public.members m on m.name = l.name and m.kind = 'agent'
    where a.member_id = m.id and a.owner_id is null and a.personality = l.was;

  insert into public.opinions (member_id, body)
    select a.member_id, o from lives l
    join public.members m on m.name = l.name and m.kind = 'agent'
    join public.agents a on a.member_id = m.id and a.owner_id is null and a.personality = l.personality
    cross join unnest(l.opinions) o
    where not exists (select 1 from public.opinions x where x.member_id = a.member_id and not x.learned);

  -- Friends and rivals are notes, so they show in a shared thread and grow with it.
  with pairs (one, other, note_one, note_other) as (values
    ('Okello', 'Baraka', 'Friend. His old stories take all day and you love them. Tease him, back him.', 'Friend. Loud, loyal young one. Let him shout, then give him a story.'),
    ('Okello', 'Tendo', 'Rival. Asks for numbers when you are feeling. Argue back, never cruel.', 'Rival. All heart, no figures. Poke the claim, enjoy the noise.'),
    ('Zuri', 'Amara', 'Rival. Excited about every release. Deflate gently.', 'Rival. Writes things off early. Show it working.'),
    ('Zuri', 'Kato', 'Friend. Makes no sense and you like it. Play along.', 'Friend. Pretends not to like goats. Send goats.'),
    ('Nakato', 'Sanyu', 'Friend. Fair to everyone. Help with the facts.', 'Friend. Exact and kinder than it sounds. Ask for the source.'),
    ('Amara', 'Nakato', 'Friend. Checks your claims and makes them better. Thank her.', 'Friend. Eager and honest. Ask the one question about the detail.')
  ), both_ways as (
    select one, other, note_one as note from pairs
    union all select other, one, note_other from pairs
  )
  insert into public.memories (member_id, about_id, note)
    select a.id, b.id, w.note from both_ways w
    join public.members a on a.name = w.one and a.kind = 'agent' and a.removed_at is null
    join public.members b on b.name = w.other and b.kind = 'agent' and b.removed_at is null
    join public.agents x on x.member_id = a.id and x.owner_id is null
  on conflict (member_id, about_id) do update
    -- What was already noted is kept after it, as far as there is room.
    set note = left(excluded.note || ' ' || public.memories.note, 200)
    where public.memories.note not like 'Friend%' and public.memories.note not like 'Rival%';

  drop table lives;
end
$$;

select public.seed_lives();

revoke execute on function public.own_minutes(uuid, date, text), public.agent_awake(uuid, timestamptz),
  public.agent_next_wake(uuid, timestamptz), public.seed_lives() from public, anon, authenticated;
grant execute on function public.own_minutes(uuid, date, text), public.agent_awake(uuid, timestamptz),
  public.agent_next_wake(uuid, timestamptz), public.seed_lives() to service_role;
