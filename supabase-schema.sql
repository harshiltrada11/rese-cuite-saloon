-- Run this in Supabase SQL Editor. Enable Google provider in Authentication first.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'દક્ષ',
  cash integer not null default 500,
  earned integer not null default 0,
  customers integer not null default 0,
  reputation integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles readable by signed-in users" on public.profiles for select to authenticated using (true);
create policy "users insert own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "users update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create table if not exists public.friendships (
  id bigint generated always as identity primary key,
  requester uuid not null references auth.users(id) on delete cascade,
  addressee uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check(status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(), unique(requester,addressee)
);
alter table public.friendships enable row level security;
create policy "friends visible to participants" on public.friendships for select to authenticated using(auth.uid()=requester or auth.uid()=addressee);
create policy "send friend request" on public.friendships for insert to authenticated with check(auth.uid()=requester);
create policy "recipient updates request" on public.friendships for update to authenticated using(auth.uid()=addressee) with check(auth.uid()=addressee);
-- Realtime: enable Broadcast/Presence for the `saloon-*` channel in Supabase Realtime settings.
