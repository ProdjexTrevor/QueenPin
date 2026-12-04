-- Resources section, News tabs and tournament calendar.

-- Articles with a category belong to Resources; without one they are news.
alter table articles add column if not exists category text;

-- Which News tab (girls, missouri, wrestling) or Resources category a feed's headlines go to.
alter table feed_sources add column if not exists tab text not null default 'girls';

-- Trusted outside links shown on each Resources category page.
create table if not exists resource_links (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  title text not null,
  url text not null,
  source text,
  blurb text,
  sort int not null default 100,
  checked_on date default current_date,
  created_at timestamptz default now()
);

-- Tournament calendar: host and a link to live brackets (Trackwrestling or FloArena).
alter table events add column if not exists host text;
alter table events add column if not exists bracket_url text;
