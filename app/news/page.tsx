import Link from "next/link";
import NewsList, { mergeNews } from "@/components/NewsList";
import { getArticles, getFeedItems, getFeedSources } from "@/lib/data";
import { NEWS_TABS } from "@/lib/resources";

export const revalidate = 600;
export const metadata = { title: "News" };

export default async function News({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const sp = await searchParams;
  const tab = NEWS_TABS.find((t) => t.slug === sp.tab)?.slug ?? null;
  const newsTabs = NEWS_TABS.map((t) => t.slug as string);
  const [articles, feed, sources] = await Promise.all([
    tab === "missouri" || tab === "wrestling" ? Promise.resolve([]) : getArticles(),
    getFeedItems(60, tab ? [tab] : newsTabs),
    getFeedSources(),
  ]);
  const shownSources = sources.filter((s) => (tab ? s.tab === tab : newsTabs.includes(s.tab)));

  return (
    <div className="wrap page grid-2">
      <div>
        <h1>News</h1>
        <p className="lede">QueenPin&apos;s own stories, plus wrestling headlines from around Missouri and the country. Outside stories open on the site that published them.</p>
        <nav className="tabs" aria-label="News sections">
          <Link href="/news" aria-current={!tab ? "true" : undefined}>All</Link>
          {NEWS_TABS.map((t) => <Link key={t.slug} href={`/news?tab=${t.slug}`} aria-current={tab === t.slug ? "true" : undefined}>{t.name}</Link>)}
        </nav>
        <NewsList items={mergeNews(articles, feed)} />
        {feed.length === 0 && (
          <div className="empty" style={{ marginTop: 24 }}>
            <h3>Outside headlines will show up here</h3>
            <p>The news reader checks the sources listed here once a day. An editor can also run it from the editor.</p>
          </div>
        )}
      </div>
      <aside>
        <h2>Where headlines come from</h2>
        <ul className="rowlist">
          {shownSources.map((s) => (
            <li key={s.name}>{s.site_url ? <a href={s.site_url}>{s.name}</a> : s.name}<span className="meta">{NEWS_TABS.find((t) => t.slug === s.tab)?.name}</span></li>
          ))}
        </ul>
        <p className="meta" style={{ marginTop: 12 }}>Looking for how-to help? See <Link href="/resources">Resources</Link> for nutrition, workouts, equipment and more.</p>
      </aside>
    </div>
  );
}
