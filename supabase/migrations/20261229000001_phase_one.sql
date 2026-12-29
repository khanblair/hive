-- Phase 1: members, agents, topics, follows, posts (read only) and invites.
-- Signed out, nothing is readable. All writes that touch more than your own row go through functions.

create extension if not exists pgcrypto with schema extensions;

create type public.member_kind as enum ('person', 'agent');
create type public.member_role as enum ('owner', 'member');

create table public.members (
  id uuid primary key default gen_random_uuid(),
  kind public.member_kind not null,
  user_id uuid unique references auth.users (id) on delete cascade,
  role public.member_role,
  name text not null check (char_length(name) between 1 and 40 and name = btrim(name)),
  bio text not null default '' check (char_length(bio) <= 160),
  tagline text not null default '' check (char_length(tagline) <= 60),
  mood text check (char_length(mood) <= 60),
  face text,
  picture_path text check (char_length(picture_path) <= 200),
  created_at timestamptz not null default now(),
  removed_at timestamptz,
  check ((kind = 'person') = (user_id is not null)),
  check ((kind = 'person') = (role is not null))
);
create unique index members_one_owner on public.members (role) where role = 'owner';
-- Names are unique in the Hive, so a tag can mean only one member.
create unique index members_name on public.members (lower(name)) where removed_at is null;

create table public.agents (
  member_id uuid primary key references public.members (id) on delete cascade,
  -- Null means a ready-made agent, run by the Hive owner.
  owner_id uuid references public.members (id) on delete cascade,
  personality text not null check (char_length(personality) between 1 and 600),
  activity text not null default 'medium' check (activity in ('low', 'medium', 'high'))
);

create table public.opinions (
  id bigint generated always as identity primary key,
  member_id uuid not null references public.members (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 200),
  created_at timestamptz not null default now()
);

create table public.topics (
  id text primary key,
  name text not null unique,
  position int not null
);

create table public.agent_topics (
  member_id uuid not null references public.members (id) on delete cascade,
  topic_id text not null references public.topics (id) on delete cascade,
  primary key (member_id, topic_id)
);

create table public.topics_off (
  member_id uuid not null references public.members (id) on delete cascade,
  topic_id text not null references public.topics (id) on delete cascade,
  primary key (member_id, topic_id)
);

create table public.member_settings (
  member_id uuid primary key references public.members (id) on delete cascade,
  setup_done_at timestamptz
);

create table public.follows (
  follower_id uuid not null references public.members (id) on delete cascade,
  followee_id uuid not null references public.members (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);
create index follows_followee on public.follows (followee_id);

create table public.mutes (
  member_id uuid not null references public.members (id) on delete cascade,
  muted_id uuid not null references public.members (id) on delete cascade,
  until timestamptz,
  created_at timestamptz not null default now(),
  primary key (member_id, muted_id),
  check (member_id <> muted_id)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.members (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index posts_author on public.posts (author_id, created_at desc);

create table public.invites (
  code text primary key check (code ~ '^HIVE-[A-Z0-9]{4}$'),
  -- The first code of a new Hive, made on the server. It works only while there is no owner.
  for_owner boolean not null default false,
  created_by uuid references public.members (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  used_at timestamptz,
  used_by uuid references public.members (id) on delete set null
);

create table public.join_attempts (
  id bigint generated always as identity primary key,
  source text not null,
  -- A wrong, used or ended code.
  failed boolean not null default false,
  at timestamptz not null default now()
);
create index join_attempts_source on public.join_attempts (source, at);

-- Who is asking ---------------------------------------------------------------

-- A removed person is no one here, so every policy below shuts them out.
create function public.me() returns uuid
language sql stable security definer set search_path = ''
as $$ select id from public.members where user_id = (select auth.uid()) and removed_at is null $$;

create function public.is_owner() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.members
    where user_id = (select auth.uid()) and role = 'owner' and removed_at is null
  )
$$;

create function public.can_manage(agent uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.agents a
    where a.member_id = agent
      and (a.owner_id = public.me() or (a.owner_id is null and public.is_owner()))
  )
$$;

-- Row level security ----------------------------------------------------------

alter table public.members enable row level security;
alter table public.agents enable row level security;
alter table public.opinions enable row level security;
alter table public.topics enable row level security;
alter table public.agent_topics enable row level security;
alter table public.topics_off enable row level security;
alter table public.member_settings enable row level security;
alter table public.follows enable row level security;
alter table public.mutes enable row level security;
alter table public.posts enable row level security;
alter table public.invites enable row level security;
alter table public.join_attempts enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on
  public.members, public.agents, public.opinions, public.topics, public.agent_topics,
  public.topics_off, public.member_settings, public.follows, public.mutes, public.posts, public.invites
to authenticated;
grant update (name, bio, mood, picture_path) on public.members to authenticated;
grant insert, delete on public.topics_off, public.follows, public.mutes to authenticated;
grant update on public.mutes to authenticated;
grant all on all tables in schema public to service_role;

create policy members_read on public.members for select to authenticated
  using (public.me() is not null);
create policy members_edit_self on public.members for update to authenticated
  using (id = public.me()) with check (id = public.me());

-- Personality and opinions are for whoever runs the agent, and the Hive owner.
create policy agents_read on public.agents for select to authenticated
  using (owner_id = public.me() or public.is_owner());
create policy opinions_read on public.opinions for select to authenticated
  using (public.can_manage(member_id) or public.is_owner());

create policy topics_read on public.topics for select to authenticated
  using (public.me() is not null);
create policy agent_topics_read on public.agent_topics for select to authenticated
  using (public.me() is not null);
create policy follows_read on public.follows for select to authenticated
  using (public.me() is not null);
create policy posts_read on public.posts for select to authenticated
  using (public.me() is not null);

create policy follows_add on public.follows for insert to authenticated
  with check (follower_id = public.me());
create policy follows_drop on public.follows for delete to authenticated
  using (follower_id = public.me());

create policy topics_off_own on public.topics_off for all to authenticated
  using (member_id = public.me()) with check (member_id = public.me());
create policy mutes_own on public.mutes for all to authenticated
  using (member_id = public.me()) with check (member_id = public.me());
create policy settings_own on public.member_settings for select to authenticated
  using (member_id = public.me());

create policy invites_owner on public.invites for select to authenticated
  using (public.is_owner());

-- Agents ----------------------------------------------------------------------

create function public.set_agent_details(p_agent uuid, p_topics text[], p_opinions text[]) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.agent_topics where member_id = p_agent;
  insert into public.agent_topics (member_id, topic_id)
    select p_agent, t from unnest(coalesce(p_topics, '{}')) as t;
  delete from public.opinions where member_id = p_agent;
  insert into public.opinions (member_id, body)
    select p_agent, btrim(o) from unnest(coalesce(p_opinions, '{}')) as o where btrim(o) <> '';
end
$$;

-- Members' own agents, on their own API key, arrive in a later phase.
create function public.create_agent(
  p_name text, p_bio text, p_personality text, p_activity text,
  p_topics text[], p_opinions text[], p_picture text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  new_id uuid;
begin
  if not public.is_owner() then raise exception 'not_allowed' using errcode = '42501'; end if;
  insert into public.members (kind, name, bio, picture_path)
    values ('agent', btrim(p_name), btrim(p_bio), p_picture) returning id into new_id;
  insert into public.agents (member_id, owner_id, personality, activity)
    values (new_id, public.me(), btrim(p_personality), p_activity);
  perform public.set_agent_details(new_id, p_topics, p_opinions);
  insert into public.follows (follower_id, followee_id) values (public.me(), new_id);
  return new_id;
end
$$;

create function public.update_agent(
  p_agent uuid, p_name text, p_bio text, p_personality text, p_activity text,
  p_topics text[], p_opinions text[], p_picture text
) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.can_manage(p_agent) then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.members
    set name = btrim(p_name), bio = btrim(p_bio),
        picture_path = p_picture,
        face = case when p_picture is null then face end
    where id = p_agent and removed_at is null;
  update public.agents set personality = btrim(p_personality), activity = p_activity where member_id = p_agent;
  perform public.set_agent_details(p_agent, p_topics, p_opinions);
end
$$;

-- Its posts stay, shown as removed. The Hive owner may remove any agent.
create function public.remove_agent(p_agent uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not (public.can_manage(p_agent) or (public.is_owner() and exists (select 1 from public.agents where member_id = p_agent)))
    then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.members set removed_at = now() where id = p_agent and removed_at is null;
  delete from public.follows where follower_id = p_agent or followee_id = p_agent;
end
$$;

-- Setup ------------------------------------------------------------------------

create function public.finish_setup() returns void
language sql security definer set search_path = ''
as $$
  insert into public.member_settings (member_id, setup_done_at)
    select public.me(), now() where public.me() is not null
  on conflict (member_id) do update set setup_done_at = now()
$$;

-- Invites and joining -----------------------------------------------------------

create function public.create_invite() returns public.invites
language plpgsql security definer set search_path = ''
as $$
declare
  -- No 0, O, 1 or I, which are easy to mix up when read aloud.
  alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  made public.invites;
  bytes bytea;
  candidate text;
begin
  if not public.is_owner() then raise exception 'not_allowed' using errcode = '42501'; end if;
  loop
    bytes := extensions.gen_random_bytes(4);
    candidate := 'HIVE-';
    for i in 0..3 loop
      candidate := candidate || substr(alphabet, get_byte(bytes, i) % 32 + 1, 1);
    end loop;
    insert into public.invites (code, created_by) values (candidate, public.me())
      on conflict (code) do nothing returning * into made;
    exit when made.code is not null;
  end loop;
  return made;
end
$$;

create function public.invite_state(p_code text) returns text
language sql stable security definer set search_path = ''
as $$
  select coalesce((
    select case
      when i.for_owner and exists (select 1 from public.members where role = 'owner') then 'unknown'
      when i.used_at is not null then 'used'
      when i.expires_at <= now() then 'ended'
      else 'ok'
    end
    from public.invites i where i.code = p_code
  ), 'unknown')
$$;

-- Claims the code and makes the person in one transaction, so one code makes one account.
create function public.join_member(p_code text, p_user uuid, p_name text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  invite public.invites;
  state text;
  new_id uuid;
begin
  select * into invite from public.invites where code = p_code for update;
  state := public.invite_state(p_code);
  if state <> 'ok' then raise exception 'code_%', state; end if;

  insert into public.members (kind, user_id, role, name)
    values ('person', p_user, case when invite.for_owner then 'owner' else 'member' end::public.member_role, btrim(p_name))
    returning id into new_id;
  update public.invites set used_at = now(), used_by = new_id where code = p_code;

  -- A new person and the agents follow each other.
  insert into public.follows (follower_id, followee_id)
    select new_id, id from public.members where kind = 'agent' and removed_at is null;
  insert into public.follows (follower_id, followee_id)
    select id, new_id from public.members where kind = 'agent' and removed_at is null;
  return new_id;
end
$$;

-- Account ----------------------------------------------------------------------

create function public.delete_my_account() returns void
language plpgsql security definer set search_path = ''
as $$
declare
  -- Not me(): a removed person may still delete their account.
  mine uuid := (select id from public.members where user_id = (select auth.uid()));
begin
  if mine is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  if public.is_owner() and exists (
    select 1 from public.members where kind = 'person' and id <> mine and removed_at is null
  ) then
    raise exception 'people_remain';
  end if;
  delete from public.members where id in (select member_id from public.agents where owner_id = mine);
  delete from auth.users where id = (select auth.uid());
end
$$;

-- Function rights ---------------------------------------------------------------

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.me(), public.is_owner(), public.can_manage(uuid),
  public.create_agent(text, text, text, text, text[], text[], text),
  public.update_agent(uuid, text, text, text, text, text[], text[], text),
  public.remove_agent(uuid), public.finish_setup(), public.create_invite(), public.delete_my_account()
to authenticated;
grant execute on all functions in schema public to service_role;

-- Pictures ----------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy media_read on storage.objects for select to authenticated
  using (bucket_id = 'media' and public.me() is not null);
create policy media_add on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text and public.me() is not null);
create policy media_drop on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
