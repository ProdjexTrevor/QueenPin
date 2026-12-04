import NewsList, { mergeNews } from "@/components/NewsList";
import { getArticles, getFeedItems, getFeedSources } from "@/lib/data";

export const revalidate = 600;
export const metadata = { title: "News" };

export default async function News() {
  const [articles, feed, sources] = await Promise.all([getArticles(), getFeedItems(60), getFeedSources()]);
  return (
    <div className="wrap page grid-2">
      <div>
        <h1>News</h1>
        <p className="lede">Our own stories, plus girls&apos; wrestling headlines from around Missouri and the country. Outside stories open on the site that published them.</p>
        <NewsList items={mergeNews(articles, feed)} />
        {feed.length === 0 && (
          <div className="empty" style={{ marginTop: 24 }}>
            <h3>Outside headlines will show up here</h3>
            <p>The news reader checks the sources listed here once a day. An editor can also run it from the admin panel.</p>
          </div>
        )}
      </div>
      <aside>
        <h2>Where headlines come from</h2>
        <ul className="rowlist">
          {sources.map((s) => (
            <li key={s.name}>{s.site_url ? <a href={s.site_url}>{s.name}</a> : s.name}</li>
          ))}
        </ul>
        <p className="meta" style={{ marginTop: 12 }}>Have a girls&apos; wrestling news source with a feed? Editors can add it in the admin panel.</p>
      </aside>
    </div>
  );
}
