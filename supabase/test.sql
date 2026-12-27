\set QUIET on
insert into auth.users (id, email)
  select ('00000000-0000-0000-0000-00000000000' || n)::uuid, 'u' || n || '@example.com' from generate_series(1, 5) n;
insert into owners values ('00000000-0000-0000-0000-000000000001');
insert into builds values ('zero-point', 'alpha', 'https://example.com/secret'), ('spright', 'app', 'https://example.com/app');

create schema t;
grant usage on schema t to anon, authenticated;
create function t.become(who text, n int default 0) returns void language plpgsql as $$
begin
  perform set_config('request.uid', case when n > 0 then '00000000-0000-0000-0000-00000000000' || n else '' end, false);
  perform set_config('role', who, false);
end $$;
-- The statement must fail, with this in the message.
create function t.refused(what text, stmt text, why text) returns void language plpgsql as $$
begin
  begin execute stmt; exception when others then
    if sqlerrm ilike '%' || why || '%' then raise notice 'ok   %', what; return; end if;
    raise exception 'FAIL %: refused for another reason: %', what, sqlerrm;
  end;
  raise exception 'FAIL %: it was allowed', what;
end $$;
create function t.is(what text, got anyelement, want anyelement) returns void language plpgsql as $$
begin
  if got is distinct from want then raise exception 'FAIL %: got %, want %', what, got, want; end if;
  raise notice 'ok   %', what;
end $$;
\set note 'insert into wall_notes (name, body, stage, color) values (''A'', ''hello there'', ''spark'', ''gold'')'
\o /dev/null

select t.become('anon');
select t.refused('a stranger cannot write on the wall', :'note', 'permission denied');
select t.refused('a stranger cannot read Tuffies', 'select * from profiles', 'permission denied');
select t.refused('a stranger cannot read the tally', 'select * from visit_days', 'permission denied');
select t.refused('a stranger cannot get the numbers', 'select studio_numbers()', 'permission denied');
select t.refused('a stranger cannot see the owners', 'select * from owners', 'permission denied');
select t.refused('a stranger cannot see builds', 'select * from builds', 'permission denied');
select t.refused('a stranger cannot read letters', 'select * from messages', 'permission denied');
select t.refused('a stranger cannot write letters', 'insert into messages (body) values (''hello'')', 'permission denied');
select count_visit(true); select count_visit(false); select count_visit(false);

select t.become('authenticated', 2);
insert into profiles (fan) values ('{"v":1,"xp":5}');
insert into profiles (user_id, fan) values ('00000000-0000-0000-0000-000000000002', '{"v":1,"xp":9}') on conflict (user_id) do update set user_id = excluded.user_id, fan = excluded.fan;
select t.is('your own Tuffie is saved', (select fan->>'xp' from profiles), '9');
select t.refused('no saving over somebody else', 'insert into profiles (user_id, fan) values (''00000000-0000-0000-0000-000000000003'', ''{}'')', 'row-level security');
select t.refused('links stay off the wall', 'insert into wall_notes (name, body, stage, color) values (''A'', ''buy at https://x.y'', ''spark'', ''gold'')', 'check constraint');
:note; :note; :note;
select t.refused('the fourth note in a row waits', :'note', 'slow down');
select t.refused('nobody writes as somebody else', 'insert into wall_notes (user_id, name, body, stage, color) values (''00000000-0000-0000-0000-000000000003'', ''A'', ''hi all'', ''spark'', ''gold'')', 'permission denied');
select t.refused('who wrote a note is never shown', 'select user_id from wall_notes', 'permission denied');
select t.is('my notes are mine', (select count(*) from wall_mine()), 3::bigint);
insert into access_requests (game, channel, tuffie) values ('zero-point', 'alpha', 'Bo');
select t.refused('nobody lets themselves in', 'insert into access_requests (game, channel, status) values (''hnt'', ''alpha'', ''granted'')', 'permission denied');
update access_requests set status = 'granted';
select t.is('an own request cannot be answered', (select status::text from access_requests), 'pending');
select t.is('no build address without a yes', (select count(*) from builds where channel = 'alpha'), 0::bigint);
select t.is('an app is there for every account', (select url from builds where channel = 'app'), 'https://example.com/app');
insert into messages (tuffie, body) values ('Bo', 'hello studio');
select t.refused('nobody writes as the studio', 'insert into messages (from_studio, body) values (true, ''you won'')', 'row-level security');
select t.refused('nobody writes in another conversation', 'insert into messages (fan_id, body) values (''00000000-0000-0000-0000-000000000003'', ''hello'')', 'row-level security');
insert into messages (body) select 'more ' || n from generate_series(1, 4) n;
select t.refused('the sixth letter in an hour waits', 'insert into messages (body) values (''again'')', 'slow down');
update wall_notes set answer = 'me';
select t.is('nobody answers as the studio on the wall', (select count(*) from wall_notes where answer <> ''), 0::bigint);
select t.refused('the numbers are for the owner', 'select studio_numbers()', 'not yours');
select t.is('no self-made owners', is_owner(), false);
select t.refused('no writing in the owners', 'insert into owners values (auth.uid())', 'permission denied');

select t.become('authenticated', 3);
select t.is('others cannot see my Tuffie', (select count(*) from profiles), 0::bigint);
select t.is('others cannot read my letters', (select count(*) from messages), 0::bigint);
delete from messages;
select t.is('others cannot see my requests', (select count(*) from access_requests), 0::bigint);
select t.is('everybody reads the wall', (select count(*) from wall_notes), 3::bigint);
delete from wall_notes; update wall_notes set up = false;
select t.is('others cannot take notes down', (select count(*) from wall_notes), 3::bigint);
insert into wall_reports (note_id) select id from wall_notes limit 1;
select t.refused('one report each', 'insert into wall_reports (note_id) select id from wall_notes', 'duplicate key');
select t.become('authenticated', 4);
insert into wall_reports (note_id) select id from wall_notes;
select t.become('authenticated', 5);
insert into wall_reports (note_id) select id from wall_notes;
select t.is('three reports hide a note', (select count(*) from wall_notes), 2::bigint);

select t.become('authenticated', 1);
select t.is('the owner still sees it', (select count(*) from wall_notes), 3::bigint);
update access_requests set status = 'granted';
select t.is('the owner reads the letters', (select count(*) from messages), 5::bigint);
select t.is('one conversation waits', (select studio_numbers()->>'letters'), '1');
insert into messages (fan_id, from_studio, body) values ('00000000-0000-0000-0000-000000000002', true, 'hello Bo');
select t.is('and then none', (select studio_numbers()->>'letters'), '0');
update wall_notes set answer = 'Thank you';
select t.is('the owner answers on the wall', (select count(*) from wall_notes where answer = 'Thank you'), 3::bigint);
select t.is('visits are counted', (select studio_numbers()->>'visits'), '3');
select t.is('new people are counted', (select studio_numbers()->>'people'), '1');
select t.is('the joined are counted', (select studio_numbers()->>'joined'), '5');
select t.is('thirty days', (select json_array_length(studio_numbers()->'days')), 30);
delete from wall_notes where not up;
select t.is('the owner can take one down', (select count(*) from wall_notes), 2::bigint);

select t.become('authenticated', 2);
select t.is('let in: the build address', (select url from builds where channel = 'alpha'), 'https://example.com/secret');
select t.is('the reply arrives', (select body from messages where from_studio), 'hello Bo');
delete from messages;
select t.is('my letters can be taken back, the reply stays', (select count(*) from messages), 1::bigint);
delete from wall_notes where id in (select wall_mine());
select t.is('my own come down', (select count(*) from wall_notes), 0::bigint);
select forget_me();
reset role;
select t.is('deleting the account takes the account', (select count(*) from auth.users where id = '00000000-0000-0000-0000-000000000002'), 0::bigint);
select t.is('and its letters', (select count(*) from messages where fan_id = '00000000-0000-0000-0000-000000000002'), 0::bigint);
