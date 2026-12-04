import Link from "next/link";
import MatDial from "@/components/MatDial";
import ChampWall from "@/components/ChampWall";
import TitleTimeline from "@/components/TitleTimeline";
import NewsList, { mergeNews } from "@/components/NewsList";
import { getArticles, getFeedItems, getChampions, getTeamChampions, getProducts, getResourceArticles, getUpcomingEvents, WEIGHTS } from "@/lib/data";
import { CATEGORIES } from "@/lib/resources";
import { SITE, fmtRange } from "@/lib/site";

export const revalidate = 600;

export default async function Home() {
  const [articles, feed, champs, teams, products, resources, upcoming] = await Promise.all([getArticles(6), getFeedItems(10, ["girls", "missouri"]), getChampions("2025-26"), getTeamChampions(), getProducts(), getResourceArticles(undefined, 3), getUpcomingEvents(4)]);
  const days = Math.ceil((new Date(SITE.nextState.start + "T09:00:00-06:00").getTime() - Date.now()) / 86400000);
  const latestTeams = teams.filter((t) => t.event?.season === "2025-26").sort((a, b) => (a.event?.class ?? 0) - (b.event?.class ?? 0));
  const news = mergeNews(articles, feed).slice(0, 7);

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>Missouri girls&apos; wrestling, all in one place</h1>
            <p>News from around the state, state champions at every weight, results back to 2019, and a page for all 240 programs.</p>
            <div className="next-up">
              {days > 0 ? <div className="big-count">{days} days</div> : null}
              <strong>until the {SITE.nextState.name}</strong>
              <span>{fmtRange(SITE.nextState.start, SITE.nextState.end)}, {SITE.nextState.place}. The girls get their own weekend for the first time.</span>
            </div>
          </div>
          <MatDial weights={WEIGHTS} />
        </div>
      </section>

      <section className="band">
        <div className="wrap grid-2">
          <div>
            <div className="head-row">
              <h2>Latest news</h2>
              <Link href="/news">All news</Link>
            </div>
            <NewsList items={news} />
          </div>
          <aside>
            <h2>Reigning team champions</h2>
            <div className="trophy">
              {latestTeams.map((t) => (
                <div key={t.event?.slug}>
                  <span className="meta">Class {t.event?.class}</span>
                  <b>{t.school ? <Link href={`/high-school/${t.school.slug}`}>{t.school.name}</Link> : "—"}</b>
                  <span className="meta">{t.points} points in 2026</span>
                </div>
              ))}
            </div>
            {upcoming.filter((e) => e.level !== "state").length > 0 && (
              <>
                <h3>Coming up</h3>
                <ul className="rowlist" style={{ marginBottom: 24 }}>
                  {upcoming.filter((e) => e.level !== "state").slice(0, 3).map((e) => (
                    <li key={e.slug}>
                      <span>{e.status === "live" && <span className="live">Live</span>}{e.name}<br /><span className="meta">{fmtRange(e.start_date, e.end_date)}</span></span>
                      {e.bracket_url && <a href={e.bracket_url} target="_blank" rel="noopener">Brackets</a>}
                    </li>
                  ))}
                </ul>
                <p style={{ marginTop: -12, marginBottom: 24 }}><Link href="/tournaments">All tournaments</Link></p>
              </>
            )}
            <h3>Shop the gear</h3>
            <ul className="rowlist">
              {products.filter((p) => p.featured).slice(0, 3).map((p) => (
                <li key={p.url}>
                  <span><strong>{p.brand}</strong> {p.name}</span>
                  <a href={p.url} target="_blank" rel="sponsored noopener">View at {p.retailer}</a>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: 12 }}><Link href="/shop">See all gear picks</Link></p>
          </aside>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="head-row">
            <h2>Resources</h2>
            <Link href="/resources">All resources</Link>
          </div>
          <ul className="chips">{CATEGORIES.map((c) => <li key={c.slug}><Link href={`/resources/${c.slug}`}>{c.name}</Link></li>)}</ul>
          {resources.length > 0 && (
            <div className="grid-3">
              {resources.map((a) => (
                <article className="next-card" key={a.slug} style={{ marginBottom: 0 }}>
                  <span className="meta">{CATEGORIES.find((c) => c.slug === a.category)?.name}</span>
                  <h3><Link href={`/news/${a.slug}`}>{a.title}</Link></h3>
                  {a.dek && <p>{a.dek}</p>}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="band dark">
        <div className="wrap">
          <div className="head-row">
            <h2>Every state team title</h2>
            <Link href="/high-school">Find your school</Link>
          </div>
          <TitleTimeline teams={teams} />
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="head-row">
            <h2>2026 state champions</h2>
            <span><Link href="/results/2026-mshsaa-girls-state-class-1">Class 1</Link> and <Link href="/results/2026-mshsaa-girls-state-class-2">Class 2</Link></span>
          </div>
          <div className="grid-2 even">
            {[1, 2].map((c) => (
              <div key={c}>
                <h3>Class {c}</h3>
                <ChampWall champs={champs.filter((r) => r.event?.class === c)} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
