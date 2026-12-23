#!/bin/bash
# Runs schema.sql in a throwaway local Postgres and tries to break its rules.
# Usage: bash supabase/test.sh   (needs Postgres 15 or later; run as root or postgres)
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
bin=$(ls -d /usr/lib/postgresql/*/bin | tail -1)
dir=$(mktemp -d)
as() { if [ "$(id -u)" = 0 ]; then runuser -u postgres -- "$@"; else "$@"; fi; }
[ "$(id -u)" = 0 ] && chown postgres "$dir"
cp "$here"/schema.sql "$here"/test.sql "$dir"/ && chmod a+r "$dir"/*.sql
as "$bin/initdb" -D "$dir/db" -A trust >/dev/null
as "$bin/pg_ctl" -D "$dir/db" -o "-k $dir -c listen_addresses=''" -w -l "$dir/log" start >/dev/null
trap 'as "$bin/pg_ctl" -D "$dir/db" -m immediate stop >/dev/null; rm -rf "$dir"' EXIT
sql() { as "$bin/psql" -h "$dir" -d postgres -qv ON_ERROR_STOP=1 "$@"; }
# What Supabase already has before the schema is run.
sql <<'SQL'
create role anon; create role authenticated;
create schema auth;
create table auth.users (id uuid primary key, email text, created_at timestamptz default now());
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;
SQL
sql -f "$dir/schema.sql"
sql -f "$dir/test.sql"
