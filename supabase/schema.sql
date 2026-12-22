-- Accounts and the alpha/beta door for the studio site.
-- Run once in the Supabase SQL editor. Sign-in itself is Supabase Auth (e-mail link).
-- To let someone in:  update access_requests set status = 'granted' where id = '…';

create type access_channel as enum ('alpha', 'beta');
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

-- Where each build lives. Never readable without a granted request.
create table builds (
  game text not null,
  channel access_channel not null,
  url text not null,
  primary key (game, channel)
);

alter table access_requests enable row level security;
alter table builds enable row level security;

create policy "read own requests" on access_requests
  for select to authenticated using ((select auth.uid()) = user_id);

-- A visitor can only ever create a pending request for themselves; there is no update policy.
create policy "ask for access" on access_requests
  for insert to authenticated with check ((select auth.uid()) = user_id and status = 'pending');

create policy "granted players see their build" on builds
  for select to authenticated using (
    exists (
      select 1 from access_requests r
      where r.user_id = (select auth.uid()) and r.game = builds.game
        and r.channel = builds.channel and r.status = 'granted'
    )
  );
