-- Rajkumar Hair Cut — Surat : Supabase schema
-- Run this in Supabase Dashboard -> SQL Editor

create table if not exists public.players (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text not null default 'Player',
  uid text not null unique,
  role text not null default 'krupal',
  money integer not null default 5000,
  day integer not null default 1,
  time_minutes integer not null default 480,
  mode text not null default 'single',
  updated_at timestamptz not null default now()
);

create table if not exists public.player_saves (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  uid text not null,
  role text,
  money integer,
  day integer,
  time_minutes integer,
  reason text,
  payload jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.friends (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  friend_uid text not null,
  friend_name text,
  created_at timestamptz not null default now(),
  unique (user_id, friend_uid)
);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.players, public.player_saves, public.friends to authenticated;

alter table public.players enable row level security;
alter table public.player_saves enable row level security;
alter table public.friends enable row level security;

create policy "players own row" on public.players
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "saves own rows" on public.player_saves
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "friends own rows" on public.friends
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Google Auth: Authentication -> Providers -> Google -> Enable
-- Add your site URL to Authentication -> URL Configuration (Site URL + Redirect URLs)
