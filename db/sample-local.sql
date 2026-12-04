-- Local testing only: sample rankings and headlines to check the layouts. Never loaded in production.
insert into rankings (season, published_on, class, weight, rank, wrestler_id, school_id, record, source_name)
select '2026-27', '2026-12-01', 1, 110, n, w.id, w.school_id, (10 - n) || '-1', 'Sample'
from (select id, school_id, row_number() over (order by name) n from wrestlers limit 5) w;
insert into feed_items (source_id, link, title, excerpt, published_at)
select id, 'https://example.com/' || md5(name), 'Sample headline from ' || name, 'A short teaser pulled from the feed.', now() - interval '1 day'
from feed_sources;
