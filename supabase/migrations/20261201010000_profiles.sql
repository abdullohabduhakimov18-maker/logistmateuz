-- Learner profiles for the site's accounts (Supabase Auth). Run once in the SQL Editor.
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text not null default '',
  username      text,
  role          text not null default 'student',
  city          text not null default '',
  country       text not null default '',
  bio           text not null default '',
  goal          text not null default '',
  avatar_color  text not null default '#02a2f0',
  stats         jsonb not null default '{}'::jsonb,   -- typing, State Match and trucking-game progress
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create unique index if not exists profiles_username on public.profiles (lower(username)) where username is not null and username <> '';

-- Each signed-in user can read and change only their own profile.
alter table public.profiles enable row level security;
drop policy if exists "Own profile: read" on public.profiles;
drop policy if exists "Own profile: insert" on public.profiles;
drop policy if exists "Own profile: update" on public.profiles;
create policy "Own profile: read" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "Own profile: insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "Own profile: update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- A profile row is created with every new account (name from the sign-up form).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
