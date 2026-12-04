import "server-only";
import seed from "@/data/seed.json";
import { dbConnected, query, one } from "@/lib/db";
export { dbConnected };

export type School = { id?: string; slug: string; name: string; city: string | null; class: number | null; class_season: string | null; district: string | null; website: string | null };
export type Ref = { slug: string; name: string } | null;
export type Wrestler = { slug: string; name: string; grad_year: number | null; school: Ref };
export type Event = { id?: string; slug: string; name: string; season: string; level: string; class: number | null; start_date: string | null; end_date: string | null; location: string | null; source_name: string | null; source_url: string | null; status: string; host?: string | null; bracket_url?: string | null };
export type Result = { weight: number; place: number | null; record: string | null; opponent_name: string | null; opponent_school: string | null; opponent_record: string | null; result_type: string | null; score: string | null; wrestler: Ref; school: Ref; event?: Pick<Event, "slug" | "name" | "season" | "class"> | null };
export type TeamScore = { place: number | null; points: number | null; school: Ref; event?: Pick<Event, "slug" | "name" | "season" | "class"> | null };
export type Ranking = { season: string; published_on: string; class: number | null; weight: number; rank: number; record: string | null; note: string | null; source_name: string | null; source_url: string | null; wrestler: Ref; school: Ref };
export type Article = { slug: string; title: string; dek: string | null; body: string; cover_url: string | null; author: string | null; category: string | null; published_at: string; status: string };
export type ResourceLink = { title: string; url: string; source: string | null; blurb: string | null };
export type FeedItem = { link: string; title: string; excerpt: string | null; image_url: string | null; published_at: string | null; source: { name: string; site_url: string | null } | null };
export type Product = { id?: string; name: string; brand: string | null; category: string | null; retailer: string | null; url: string; image_url: string | null; price_text: string | null; blurb: string | null; featured: boolean; sort: number };


// ---------- fallback (before the database is connected) ----------
const S = seed as any;
const schoolRef = (slug: string): Ref => {
  const s = S.schools.find((x: any) => x.slug === slug);
  return s ? { slug: s.slug, name: s.name } : null;
};
const wrestlerRef = (slug: string): Ref => {
  const w = S.wrestlers.find((x: any) => x.slug === slug);
  return w ? { slug: w.slug, name: w.name } : null;
};
const eventRef = (slug: string) => {
  const e = S.events.find((x: any) => x.slug === slug);
  return e ? { slug: e.slug, name: e.name, season: e.season, class: e.class } : null;
};
const seedResults = (): Result[] =>
  S.results.map((r: any) => ({ ...r, wrestler: wrestlerRef(r.wrestler_slug), school: schoolRef(r.school_slug), event: eventRef(r.event_slug) }));
const seedTeams = (): TeamScore[] =>
  S.team_scores.map((t: any) => ({ place: t.place, points: t.points, school: schoolRef(t.school_slug), event: eventRef(t.event_slug), _event: t.event_slug }));

// SQL fragments that shape rows like the types above.
const REF = (t: string) => `case when ${t}.id is null then null else json_build_object('slug', ${t}.slug, 'name', ${t}.name) end`;
const EV = `json_build_object('slug', e.slug, 'name', e.name, 'season', e.season, 'class', e.class)`;
const RESULT_SQL = `select r.weight, r.place, r.record, r.opponent_name, r.opponent_school, r.opponent_record, r.result_type, r.score,
  ${REF("w")} as wrestler, ${REF("s")} as school, ${EV} as event
  from results r join events e on e.id = r.event_id
  left join wrestlers w on w.id = r.wrestler_id left join schools s on s.id = r.school_id`;
const TEAM_SQL = `select t.place, t.points::float as points, ${REF("s")} as school, ${EV} as event
  from team_scores t join events e on e.id = t.event_id left join schools s on s.id = t.school_id`;
const RANK_SQL = `select k.season, to_char(k.published_on, 'YYYY-MM-DD') as published_on, k.class, k.weight, k.rank, k.record, k.note, k.source_name, k.source_url,
  ${REF("w")} as wrestler, ${REF("s")} as school
  from rankings k left join wrestlers w on w.id = k.wrestler_id left join schools s on s.id = k.school_id`;
const EVENT_COLS = `id, slug, name, season, level, class, to_char(start_date,'YYYY-MM-DD') as start_date, to_char(end_date,'YYYY-MM-DD') as end_date, location, source_name, source_url, status, host, bracket_url`;

async function q<T>(run: () => Promise<T>, fallback: () => T): Promise<T> {
  if (!dbConnected) return fallback();
  try {
    return await run();
  } catch (e) {
    console.error(e);
    return fallback();
  }
}
const iso = (rows: any[]) => rows.map((r) => ({ ...r, published_at: r.published_at ? new Date(r.published_at).toISOString() : null }));

// ---------- articles & news ----------
const seedPublished = () => S.articles.filter((a: any) => a.status === "published").sort((a: any, b: any) => b.published_at.localeCompare(a.published_at));

// News stories: articles without a Resources category.
export const getArticles = (limit = 50) =>
  q<Article[]>(
    async () => iso(await query(`select * from articles where status = 'published' and category is null order by published_at desc limit $1`, [limit])),
    () => seedPublished().filter((a: any) => !a.category).slice(0, limit)
  );

export const getResourceArticles = (category?: string, limit = 50) =>
  q<Article[]>(
    async () => iso(await query(`select * from articles where status = 'published' and category is not null ${category ? "and category = $2" : ""} order by published_at desc limit $1`, category ? [limit, category] : [limit])),
    () => seedPublished().filter((a: any) => a.category && (!category || a.category === category)).slice(0, limit)
  );

export const getResourceLinkCounts = () =>
  q<Record<string, number>>(
    async () => Object.fromEntries((await query(`select category, count(*)::int as n from resource_links group by category`)).map((r: any) => [r.category, r.n])),
    () => (S.resource_links ?? []).reduce((m: any, l: any) => ((m[l.category] = (m[l.category] ?? 0) + 1), m), {})
  );

export const getResourceLinks = (category: string) =>
  q<ResourceLink[]>(
    () => query(`select title, url, source, blurb from resource_links where category = $1 order by sort, title`, [category]),
    () => (S.resource_links ?? []).filter((l: any) => l.category === category).sort((a: any, b: any) => a.sort - b.sort)
  );

export const getArticle = (slug: string) =>
  q<Article | null>(
    async () => iso(await query(`select * from articles where slug = $1 and status = 'published'`, [slug]))[0] ?? null,
    () => S.articles.find((a: any) => a.slug === slug) ?? null
  );

// Headlines for one or more News tabs or Resources categories (all when none given).
export const getFeedItems = (limit = 40, tabs?: string[]) =>
  q<FeedItem[]>(
    async () => iso(await query(`select i.link, i.title, i.excerpt, i.image_url, i.published_at, json_build_object('name', f.name, 'site_url', f.site_url) as source
      from feed_items i left join feed_sources f on f.id = i.source_id where not i.hidden ${tabs?.length ? "and f.tab = any($2)" : ""}
      order by i.pinned desc, i.published_at desc nulls last limit $1`, tabs?.length ? [limit, tabs] : [limit])),
    () => []
  );

export const getFeedSources = () =>
  q<{ name: string; site_url: string | null; tab: string }[]>(
    () => query(`select name, site_url, tab from feed_sources where active order by name`),
    () => S.feed_sources.filter((f: any) => f.active)
  );

// Tournaments that haven't finished yet, soonest first.
export const getUpcomingEvents = (limit = 50) =>
  q<Event[]>(
    () => query(`select ${EVENT_COLS} from events where coalesce(end_date, start_date) >= (now() at time zone 'America/Chicago')::date order by start_date, name limit $1`, [limit]),
    () => {
      const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });
      return S.events.filter((e: any) => (e.end_date ?? e.start_date ?? "") >= today).sort((a: any, b: any) => a.start_date.localeCompare(b.start_date)).slice(0, limit);
    }
  );

// ---------- events & results ----------
export const getEvents = () =>
  q<Event[]>(
    () => query(`select ${EVENT_COLS} from events order by season desc, start_date desc nulls last, class nulls first`),
    () => [...S.events].sort((a: any, b: any) => b.season.localeCompare(a.season) || (a.class ?? 0) - (b.class ?? 0))
  );

export const getEvent = (slug: string) =>
  q<Event | null>(() => one(`select ${EVENT_COLS} from events where slug = $1`, [slug]), () => S.events.find((e: any) => e.slug === slug) ?? null);

export const getEventResults = (slug: string) =>
  q<{ results: Result[]; teams: TeamScore[] }>(
    async () => {
      const [results, teams] = await Promise.all([
        query<Result>(`${RESULT_SQL} where e.slug = $1 order by r.weight, r.place`, [slug]),
        query<TeamScore>(`${TEAM_SQL} where e.slug = $1 order by t.place`, [slug]),
      ]);
      return { results, teams };
    },
    () => ({ results: seedResults().filter((r) => r.event?.slug === slug), teams: seedTeams().filter((t: any) => t._event === slug) })
  );

export const getChampions = (season: string) =>
  q<Result[]>(
    () => query(`${RESULT_SQL} where e.season = $1 and e.level = 'state' and r.place = 1 order by r.weight`, [season]),
    () => seedResults().filter((r) => r.place === 1 && r.event?.season === season).sort((a, b) => a.weight - b.weight)
  );

export const getTeamChampions = () =>
  q<TeamScore[]>(
    () => query(`${TEAM_SQL} where e.level = 'state' and t.place = 1`),
    () => seedTeams().filter((t) => t.place === 1)
  );

// ---------- rankings ----------
export async function getRankings(season?: string) {
  const rows = await q<Ranking[]>(
    () => query(`${RANK_SQL} where k.published_on = (select max(published_on) from rankings ${season ? "where season = $1" : ""}) ${season ? "and k.season = $1" : ""} order by k.weight, k.class nulls first, k.rank`, season ? [season] : []),
    () => []
  );
  return { latest: rows[0]?.published_on, rows };
}

// ---------- schools & wrestlers ----------
export const getSchools = () =>
  q<School[]>(() => query(`select * from schools order by name`), () => [...S.schools].sort((a: any, b: any) => a.name.localeCompare(b.name)));

export async function getSchool(slug: string) {
  if (!dbConnected) {
    const school = S.schools.find((s: any) => s.slug === slug);
    if (!school) return null;
    return {
      school: school as School,
      results: seedResults().filter((r) => r.school?.slug === slug),
      teams: seedTeams().filter((t) => t.school?.slug === slug),
      wrestlers: S.wrestlers.filter((w: any) => w.school_slug === slug).map((w: any) => ({ slug: w.slug, name: w.name, grad_year: w.grad_year })),
    };
  }
  const school = await one<School>(`select * from schools where slug = $1`, [slug]);
  if (!school) return null;
  const [results, teams, wrestlers] = await Promise.all([
    query<Result>(`${RESULT_SQL} where s.slug = $1`, [slug]),
    query<TeamScore>(`${TEAM_SQL} where s.slug = $1`, [slug]),
    query(`select w.slug, w.name, w.grad_year from wrestlers w join schools s on s.id = w.school_id where s.slug = $1 order by w.name`, [slug]),
  ]);
  return { school, results, teams, wrestlers };
}

export async function getWrestler(slug: string) {
  if (!dbConnected) {
    const w = S.wrestlers.find((x: any) => x.slug === slug);
    if (!w) return null;
    return { wrestler: { slug: w.slug, name: w.name, grad_year: w.grad_year, school: schoolRef(w.school_slug) } as Wrestler, results: seedResults().filter((r) => r.wrestler?.slug === slug), rankings: [] as Ranking[] };
  }
  const wrestler = await one<Wrestler>(`select w.slug, w.name, w.grad_year, ${REF("s")} as school from wrestlers w left join schools s on s.id = w.school_id where w.slug = $1`, [slug]);
  if (!wrestler) return null;
  const [results, rankings] = await Promise.all([
    query<Result>(`${RESULT_SQL} where w.slug = $1 order by e.season desc`, [slug]),
    query<Ranking>(`${RANK_SQL} where w.slug = $1 order by k.published_on desc limit 10`, [slug]),
  ]);
  return { wrestler, results, rankings };
}

// ---------- shop ----------
export const getProducts = () =>
  q<Product[]>(() => query(`select * from products where active order by sort`), () => S.products);

export const WEIGHTS: number[] = S.weights;
