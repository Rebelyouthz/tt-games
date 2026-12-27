-- The studio's server: accounts, Tuffies, the wall, letters, the visit tally, and the door to builds and apps.
-- Paste the whole file into the Supabase SQL editor and run it once.
-- Sign-in itself (Google, Apple, e-mail link) is Supabase Auth.
--
-- Afterwards make yourself the owner, with the address you signed in with:
--   insert into owners select id from auth.users where email = 'you@example.com';
-- The owner sees the numbers at /desk, answers requests there and can take notes off the wall.

begin;

-- ───────────── who owns the studio ─────────────

create table owners (user_id uuid primary key references auth.users on delete cascade);
alter table owners enable row level security;
revoke all on owners from anon, authenticated;

create function is_owner() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.owners where user_id = (select auth.uid())) $$;

-- ───────────── Tuffies ─────────────

create table profiles (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  fan jsonb not null check (jsonb_typeof(fan) = 'object' and length(fan::text) < 40000),
  updated_at timestamptz not null default now()
);
alter table profiles enable row level security;
revoke all on profiles from anon, authenticated;
grant select, insert, update on profiles to authenticated;
create policy "your own Tuffie" on profiles
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ───────────── the wall ─────────────

create table wall_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 24),
  body text not null check (char_length(btrim(body)) between 2 and 280 and body !~* '(https?:|www\.)'),
  game text not null default '' check (char_length(game) <= 40),
  stage text not null check (stage in ('spark', 'drip', 'molten', 'crowned')),
  color text not null check (color in ('gold', 'blood', 'ember', 'water', 'moss')),
  wear jsonb not null default '{}' check (jsonb_typeof(wear) = 'object' and length(wear::text) < 120),
  up boolean not null default true,
  -- What the studio wrote underneath it.
  answer text not null default '' check (char_length(answer) <= 500),
  created_at timestamptz not null default now()
);
create index on wall_notes (created_at desc) where up;
create index on wall_notes (user_id, created_at);
alter table wall_notes enable row level security;
revoke all on wall_notes from anon, authenticated;
-- Column by column: who wrote a note (user_id) can never be read, and a writer can only fill in the note.
grant select (id, name, body, game, stage, color, wear, up, answer, created_at) on wall_notes to anon, authenticated;
grant insert (name, body, game, stage, color, wear) on wall_notes to authenticated;
grant update (up, answer) on wall_notes to authenticated;
grant delete on wall_notes to authenticated;

create policy "everybody reads the wall" on wall_notes for select to anon, authenticated using (up);
create policy "the owner reads all of it" on wall_notes for select to authenticated using ((select is_owner()));
create policy "write as yourself" on wall_notes for insert to authenticated with check ((select auth.uid()) = user_id and up);
create policy "the owner hides and answers notes" on wall_notes for update to authenticated using ((select is_owner())) with check ((select is_owner()));
create policy "take your own down" on wall_notes for delete to authenticated using ((select auth.uid()) = user_id or (select is_owner()));

-- Three notes in ten minutes, twenty in a day.
create function wall_pace() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.wall_notes where user_id = new.user_id and created_at > now() - interval '10 minutes') >= 3
     or (select count(*) from public.wall_notes where user_id = new.user_id and created_at > now() - interval '1 day') >= 20 then
    raise exception 'slow down' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger wall_pace before insert on wall_notes for each row execute function wall_pace();

-- Which notes are mine, without showing anybody whose the others are.
create function wall_mine() returns setof uuid
  language sql stable security definer set search_path = ''
  as $$ select id from public.wall_notes where user_id = (select auth.uid()) $$;

create table wall_reports (
  note_id uuid not null references wall_notes on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (note_id, user_id)
);
alter table wall_reports enable row level security;
revoke all on wall_reports from anon, authenticated;
grant insert (note_id) on wall_reports to authenticated;
create policy "report as yourself" on wall_reports for insert to authenticated with check ((select auth.uid()) = user_id);

-- Three different people report it: it comes down until the owner has looked.
create function wall_reported() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.wall_reports where note_id = new.note_id) >= 3 then
    update public.wall_notes set up = false where id = new.note_id;
  end if;
  return null;
end $$;
create trigger wall_reported after insert on wall_reports for each row execute function wall_reported();

-- ───────────── letters: one private conversation per account ─────────────

create table messages (
  id uuid primary key default gen_random_uuid(),
  -- Whose conversation it is. The studio's replies carry the same id.
  fan_id uuid not null default auth.uid() references auth.users on delete cascade,
  from_studio boolean not null default false,
  tuffie text not null default '' check (char_length(tuffie) <= 24),
  about text not null default '' check (char_length(about) <= 40),
  body text not null check (char_length(btrim(body)) between 2 and 2000),
  created_at timestamptz not null default now()
);
create index on messages (fan_id, created_at);
create index on messages (created_at desc);
alter table messages enable row level security;
revoke all on messages from anon, authenticated;
grant select, delete on messages to authenticated;
grant insert (fan_id, from_studio, tuffie, about, body) on messages to authenticated;
create policy "read your own conversation" on messages for select to authenticated using ((select auth.uid()) = fan_id or (select is_owner()));
create policy "write to the studio, or as it" on messages for insert to authenticated
  with check (((select auth.uid()) = fan_id and not from_studio) or ((select is_owner()) and from_studio));
create policy "take back what you wrote" on messages for delete to authenticated using (((select auth.uid()) = fan_id and not from_studio) or (select is_owner()));

-- Five letters an hour from one account. The studio may answer as often as it likes.
create function mail_pace() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if not new.from_studio and (select count(*) from public.messages where fan_id = new.fan_id and not from_studio and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'slow down' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger mail_pace before insert on messages for each row execute function mail_pace();

-- ───────────── visits: one row per day, nothing about anybody ─────────────

create table visit_days (
  day date primary key default current_date,
  visits integer not null default 0,
  people integer not null default 0
);
alter table visit_days enable row level security;
revoke all on visit_days from anon, authenticated;

create function count_visit(first boolean) returns void
  language sql security definer set search_path = ''
  as $$
    insert into public.visit_days as v (day, visits, people) values (current_date, 1, first::int)
    on conflict (day) do update set visits = v.visits + 1, people = v.people + first::int
  $$;

-- Everything tied to an account hangs on this one row, so it all goes with it.
create function forget_me() returns void
  language sql security definer set search_path = ''
  as $$ delete from auth.users where id = auth.uid() $$;
revoke execute on function forget_me() from public, anon;
grant execute on function forget_me() to authenticated;

create function studio_numbers() returns json
  language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_owner() then raise exception 'not yours' using errcode = '42501'; end if;
  return (select json_build_object(
    'visits', (select coalesce(sum(visits), 0) from public.visit_days),
    'people', (select coalesce(sum(people), 0) from public.visit_days),
    'today', (select coalesce(max(visits), 0) from public.visit_days where day = current_date),
    'joined', (select count(*) from auth.users),
    'joined_week', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'notes', (select count(*) from public.wall_notes),
    'waiting', (select count(*) from public.access_requests where status = 'pending'),
    'letters', (select count(*) from (select distinct on (fan_id) from_studio from public.messages order by fan_id, created_at desc) last where not last.from_studio),
    'days', (select json_agg(d order by d.day) from (
      select g::date as day, coalesce(v.visits, 0) as visits, coalesce(v.people, 0) as people,
        (select count(*) from auth.users u where u.created_at::date = g::date) as joined
      from generate_series(current_date - 29, current_date, interval '1 day') g
      left join public.visit_days v on v.day = g::date) d)
  ));
end $$;

-- ───────────── the door to builds and apps ─────────────

create type access_channel as enum ('alpha', 'beta', 'demo', 'app');
create type access_status as enum ('pending', 'granted', 'declined');

create table access_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  game text not null check (char_length(game) <= 40),
  channel access_channel not null,
  tuffie text not null default '' check (char_length(tuffie) <= 24),
  note text not null default '' check (char_length(note) <= 500),
  status access_status not null default 'pending',
  created_at timestamptz not null default now(),
  unique (user_id, game, channel)
);

-- Where each build and app lives. A demo or an app is for every account; alpha and beta need a granted request.
-- An app goes in under its page's name, e.g. ('spright', 'app', 'https://…').
create table builds (
  game text not null,
  channel access_channel not null,
  url text not null,
  primary key (game, channel)
);

alter table access_requests enable row level security;
alter table builds enable row level security;
revoke all on access_requests, builds from anon, authenticated;
grant select on access_requests, builds to authenticated;
grant insert (game, channel, tuffie, note) on access_requests to authenticated;
grant update (status) on access_requests to authenticated;

create policy "read your own requests" on access_requests
  for select to authenticated using ((select auth.uid()) = user_id or (select is_owner()));
-- A visitor can only ever create a pending request for themselves.
create policy "ask for access" on access_requests
  for insert to authenticated with check ((select auth.uid()) = user_id and status = 'pending');
create policy "the owner answers" on access_requests
  for update to authenticated using ((select is_owner())) with check ((select is_owner()));

create policy "accounts see what is open, and what they were let into" on builds
  for select to authenticated using (
    channel in ('demo', 'app') or exists (
      select 1 from access_requests r
      where r.user_id = (select auth.uid()) and r.game = builds.game
        and r.channel = builds.channel and r.status = 'granted'
    )
  );

-- ───────────── who may call what ─────────────

revoke execute on function is_owner(), wall_mine(), wall_pace(), wall_reported(), mail_pace(), count_visit(boolean), studio_numbers() from public, anon, authenticated;
grant execute on function is_owner(), wall_mine(), studio_numbers() to authenticated;
grant execute on function count_visit(boolean) to anon, authenticated;

commit;
