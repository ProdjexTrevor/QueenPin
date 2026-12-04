-- QueenPin: Missouri girls' wrestling hub


create table weight_classes (weight int primary key);

create table schools (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  city text,
  class smallint,
  class_season text,
  district text,
  website text,
  created_at timestamptz default now()
);

create table wrestlers (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  school_id uuid references schools(id) on delete set null,
  grad_year int,
  created_at timestamptz default now()
);

create table events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  season text not null,
  level text not null default 'tournament' check (level in ('state','district','sectional','tournament','dual','national')),
  class smallint,
  start_date date,
  end_date date,
  location text,
  source_name text,
  source_url text,
  status text not null default 'final' check (status in ('upcoming','live','final')),
  created_at timestamptz default now()
);

create table results (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  weight int not null,
  place int,
  wrestler_id uuid references wrestlers(id) on delete set null,
  school_id uuid references schools(id) on delete set null,
  record text,
  opponent_name text,
  opponent_school text,
  opponent_record text,
  result_type text,
  score text,
  created_at timestamptz default now()
);
create index on results (event_id);
create index on results (wrestler_id);
create index on results (school_id);

create table team_scores (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  school_id uuid references schools(id) on delete set null,
  place int,
  points numeric
);
create index on team_scores (event_id);
create index on team_scores (school_id);

create table rankings (
  id uuid primary key default gen_random_uuid(),
  season text not null,
  published_on date not null default current_date,
  class smallint,
  weight int not null,
  rank int not null,
  wrestler_id uuid references wrestlers(id) on delete cascade,
  school_id uuid references schools(id) on delete set null,
  record text,
  note text,
  source_name text,
  source_url text,
  created_at timestamptz default now()
);
create index on rankings (season, published_on);

create table articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  dek text,
  body text not null default '',
  cover_url text,
  author text,
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table feed_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  url text unique not null,
  site_url text,
  keywords text[] not null default '{}',
  active boolean not null default true,
  last_fetched_at timestamptz,
  last_error text,
  created_at timestamptz default now()
);

create table feed_items (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references feed_sources(id) on delete cascade,
  link text unique not null,
  title text not null,
  excerpt text,
  image_url text,
  published_at timestamptz,
  hidden boolean not null default false,
  pinned boolean not null default false,
  created_at timestamptz default now()
);
create index on feed_items (published_at desc);

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text,
  category text,
  retailer text,
  url text not null,
  image_url text,
  price_text text,
  blurb text,
  featured boolean not null default false,
  sort int not null default 100,
  active boolean not null default true,
  created_at timestamptz default now()
);

