import Link from "next/link";
import { CATEGORIES } from "@/lib/resources";
import { getResourceArticles, getResourceLinkCounts } from "@/lib/data";
import { fmtDate } from "@/lib/site";

export const revalidate = 600;
export const metadata = { title: "Resources" };

export default async function Resources() {
  const [articles, linkCounts] = await Promise.all([getResourceArticles(undefined, 200), getResourceLinkCounts()]);
  const latest = articles.slice(0, 4);
  return (
    <div className="wrap page">
      <h1>Resources</h1>
      <p className="lede">Practical help for wrestlers, parents and coaches: what to eat, how to train, how weight works in Missouri, and what comes after high school.</p>

      <ul className="cat-grid">
        {CATEGORIES.map((c) => {
          const n = articles.filter((a) => a.category === c.slug).length, l = linkCounts[c.slug] ?? 0;
          const count = [n && `${n} article${n > 1 ? "s" : ""}`, l && `${l} trusted link${l > 1 ? "s" : ""}`].filter(Boolean).join(", ") || "Coming soon";
          return (
            <li key={c.slug}>
              <Link href={`/resources/${c.slug}`}>
                <strong>{c.name}</strong>
                <span>{c.blurb}</span>
                <small>{count}</small>
              </Link>
            </li>
          );
        })}
      </ul>

      {latest.length > 0 && (
        <section style={{ marginTop: 48 }}>
          <h2>New in Resources</h2>
          <ul className="rowlist">
            {latest.map((a) => (
              <li key={a.slug}>
                <span><Link href={`/news/${a.slug}`}><strong>{a.title}</strong></Link>{a.dek && <><br /><span className="meta">{a.dek}</span></>}</span>
                <span className="meta">{fmtDate(a.published_at)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
