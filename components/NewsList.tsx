import Link from "next/link";
import type { Article, FeedItem } from "@/lib/data";
import { fmtDate } from "@/lib/site";

type Item = { kind: "ours"; a: Article; date: string } | { kind: "feed"; f: FeedItem; date: string };

export function mergeNews(articles: Article[], feed: FeedItem[]): Item[] {
  return [
    ...articles.map((a) => ({ kind: "ours" as const, a, date: a.published_at })),
    ...feed.map((f) => ({ kind: "feed" as const, f, date: f.published_at ?? "" })),
  ].sort((x, y) => y.date.localeCompare(x.date));
}

export default function NewsList({ items, showExcerpt = true }: { items: Item[]; showExcerpt?: boolean }) {
  return (
    <div>
      {items.map((it) =>
        it.kind === "ours" ? (
          <article className="story" key={"a" + it.a.slug}>
            <h3><Link href={`/news/${it.a.slug}`}>{it.a.title}</Link></h3>
            {showExcerpt && it.a.dek && <p>{it.a.dek}</p>}
            <div className="meta"><span className="ours">Original</span>{fmtDate(it.a.published_at)}</div>
          </article>
        ) : (
          <article className="story" key={"f" + it.f.link}>
            <h3><a href={it.f.link} target="_blank" rel="noopener">{it.f.title}</a></h3>
            {showExcerpt && it.f.excerpt && <p>{it.f.excerpt}</p>}
            <div className="meta"><span className="src">{it.f.source?.name ?? "External"}</span>{it.f.published_at && `, ${fmtDate(it.f.published_at)}`}</div>
          </article>
        )
      )}
    </div>
  );
}
