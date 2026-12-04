import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, category as findCategory } from "@/lib/resources";
import { getResourceArticles, getResourceLinks, getFeedItems } from "@/lib/data";
import { fmtDate } from "@/lib/site";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const c = findCategory((await params).category);
  return { title: c ? c.name : "Resources" };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const c = findCategory((await params).category);
  if (!c) notFound();
  const [articles, links, feed] = await Promise.all([getResourceArticles(c.slug), getResourceLinks(c.slug), getFeedItems(10, [c.slug])]);
  const empty = !articles.length && !feed.length && c.slug !== "getting-started";

  return (
    <div className="wrap page">
      <p className="meta"><Link href="/resources">Resources</Link></p>
      <h1>{c.name}</h1>
      <p className="lede">{c.blurb}</p>

      <div className="grid-2">
        <div>
          {c.slug === "getting-started" && (
            <div className="next-card">
              <h3><Link href="/guide">The QueenPin guide to girls&apos; wrestling in Missouri</Link></h3>
              <p>Weight classes, how the season works, what to do first, and wrestling in college.</p>
            </div>
          )}
          {articles.map((a) => (
            <article className="story" key={a.slug}>
              <h3><Link href={`/news/${a.slug}`}>{a.title}</Link></h3>
              {a.dek && <p>{a.dek}</p>}
              <div className="meta">{fmtDate(a.published_at)}</div>
            </article>
          ))}
          {feed.map((f) => (
            <article className="story" key={f.link}>
              <h3><a href={f.link} target="_blank" rel="noopener">{f.title}</a></h3>
              {f.excerpt && <p>{f.excerpt}</p>}
              <div className="meta"><span className="src">{f.source?.name}</span>{f.published_at && `, ${fmtDate(f.published_at)}`}</div>
            </article>
          ))}
          {empty && (
            <div className="empty">
              <h2>QueenPin articles are on the way</h2>
              <p>{links.length ? "Until then, start with the trusted links on this page." : <>Until then, browse the other <Link href="/resources">Resources</Link> categories.</>}</p>
            </div>
          )}
        </div>
        <aside>
          {links.length > 0 && (
            <>
              <h2>Trusted links</h2>
              <ul className="linklist">
                {links.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noopener">{l.title}</a>
                    {l.source && <span className="meta"> {l.source}</span>}
                    {l.blurb && <p>{l.blurb}</p>}
                  </li>
                ))}
              </ul>
            </>
          )}
          <h3 style={{ marginTop: 24 }}>More categories</h3>
          <ul className="chips">
            {CATEGORIES.filter((x) => x.slug !== c.slug).map((x) => <li key={x.slug}><Link href={`/resources/${x.slug}`}>{x.name}</Link></li>)}
          </ul>
        </aside>
      </div>
    </div>
  );
}
