-- ============================================================
-- Guru Prasad Digital Studio - Review Link Generator Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Links table
create table if not exists links (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  title text not null default 'Your Content',
  destination_url text not null,
  gmaps_review_url text not null,
  click_count integer default 0 not null,
  review_click_count integer default 0 not null,
  created_at timestamp with time zone default now() not null
);

-- Enable Row Level Security
alter table links enable row level security;

-- Public can read links (needed for the viewer redirect flow)
create policy "Public can read links"
  on links for select
  using (true);

-- Only authenticated users can insert/update/delete
create policy "Auth users can insert links"
  on links for insert
  with check (auth.role() = 'authenticated');

create policy "Auth users can update links"
  on links for update
  using (auth.role() = 'authenticated');

create policy "Auth users can delete links"
  on links for delete
  using (auth.role() = 'authenticated');

-- RPC: Increment click count (runs as DEFINER so anon can call it)
create or replace function increment_click_count(link_slug text)
returns void
language sql
security definer
as $$
  update links
  set click_count = click_count + 1
  where slug = link_slug;
$$;

-- RPC: Increment review click count
create or replace function increment_review_click(link_slug text)
returns void
language sql
security definer
as $$
  update links
  set review_click_count = review_click_count + 1
  where slug = link_slug;
$$;

-- Index for fast slug lookups
create index if not exists links_slug_idx on links(slug);
