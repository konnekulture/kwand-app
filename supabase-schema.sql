-- ====================================================================
-- JAY KWANDA PORTFOLIO - SUPABASE DATABASE SCHEMA
-- ====================================================================
-- Copy and run this script in the Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- to create the tables, triggers, and Row Level Security (RLS) policies.

-- --------------------------------------------------------------------
-- 1. Create Profiles Table (Synchronized with auth.users)
-- --------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  email text,
  avatar_url text,
  role text default 'user' check (role in ('admin', 'user')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  last_login timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.profiles enable row level security;

-- --------------------------------------------------------------------
-- 2. Create Content Items Table (Music, Videos, VFX, Posts)
-- --------------------------------------------------------------------
create table if not exists public.content_items (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  type text not null check (type in ('audio', 'video', 'post', 'vfx')),
  file_url text not null,
  cover_url text,
  is_public boolean default true,
  allow_download boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.content_items enable row level security;

-- --------------------------------------------------------------------
-- 3. Create Messages Table (Inquiries and contacts)
-- --------------------------------------------------------------------
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid references public.profiles(id) on delete set null,
  sender_name text not null,
  sender_email text not null,
  message text not null,
  media_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.messages enable row level security;

-- --------------------------------------------------------------------
-- 4. Create Social Links Table
-- --------------------------------------------------------------------
create table if not exists public.social_links (
  id uuid default gen_random_uuid() primary key,
  platform text not null,
  url text not null
);

-- Enable Row Level Security
alter table public.social_links enable row level security;

-- --------------------------------------------------------------------
-- 5. Helper Function to Check if Current User is Admin
-- --------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
end;
$$ language plpgsql security definer;

-- --------------------------------------------------------------------
-- 6. Row Level Security (RLS) Policies
-- --------------------------------------------------------------------

-- --- Profiles Policies ---
-- Everyone can view profiles (to see author details if needed)
create policy "Allow public read access to profiles"
  on public.profiles for select
  using (true);

-- Users can update only their own profile
create policy "Allow users to update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Admins can manage all profiles
create policy "Admins can manage all profiles"
  on public.profiles for all
  using (public.is_admin());

-- --- Content Items Policies ---
-- Everyone can view public content items
create policy "Allow public read access to content items"
  on public.content_items for select
  using (is_public = true or public.is_admin());

-- Admins can manage all content items
create policy "Admins can manage all content items"
  on public.content_items for all
  using (public.is_admin());

-- --- Messages Policies ---
-- Any authenticated user can insert messages (send a message to Jay Kwanda)
create policy "Allow authenticated users to send messages"
  on public.messages for insert
  with check (auth.uid() = sender_id);

-- Users can view their own sent messages
create policy "Allow users to read their own sent messages"
  on public.messages for select
  using (auth.uid() = sender_id or public.is_admin());

-- Admins can manage all messages (read, update, delete)
create policy "Admins can manage all messages"
  on public.messages for all
  using (public.is_admin());

-- --- Social Links Policies ---
-- Public read access to social links
create policy "Allow public read access to social links"
  on public.social_links for select
  using (true);

-- Admins can manage social links
create policy "Admins can manage social links"
  on public.social_links for all
  using (public.is_admin());

-- --------------------------------------------------------------------
-- 7. Automated User Profiles Sync Trigger
-- --------------------------------------------------------------------
-- This trigger automatically creates a profile entry when a user registers or logs in via Google
create or replace function public.handle_new_user()
returns trigger as $$
declare
  fullname text;
  avatarurl text;
  userrole text;
begin
  -- Resolve full name from metadata
  fullname := coalesce(
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'name',
    split_part(new.email, '@', 1)
  );
  
  -- Resolve avatar url from metadata
  avatarurl := coalesce(
    new.raw_user_meta_data->>'avatar_url',
    new.raw_user_meta_data->>'picture',
    ''
  );

  -- Assign admin role if owner, else default user
  if new.email = 'ruzimarwanda@gmail.com' then
    userrole := 'admin';
  else
    userrole := 'user';
  end if;

  insert into public.profiles (id, full_name, email, avatar_url, role, created_at, last_login)
  values (
    new.id,
    fullname,
    new.email,
    avatarurl,
    userrole,
    coalesce(new.created_at, now()),
    now()
  )
  on conflict (id) do update
  set
    full_name = fullname,
    avatar_url = avatarurl,
    last_login = now();

  return new;
end;
$$ language plpgsql security definer;

-- Trigger to execute on auth user creation
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
