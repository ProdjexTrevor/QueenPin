import { notFound } from "next/navigation";
import { marked } from "marked";
import { getArticle } from "@/lib/data";
import Link from "next/link";
import { fmtDate } from "@/lib/site";
import { category as findCategory, SAFETY_NOTE } from "@/lib/resources";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  return { title: a?.title ?? "Story", description: a?.dek ?? undefined };
}

export default async function Story({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  const cat = findCategory(a.category);
  return (
    <div className="wrap page">
      <p className="meta">{cat ? <><Link href="/resources">Resources</Link>{" / "}<Link href={`/resources/${cat.slug}`}>{cat.name}</Link></> : <Link href="/news">News</Link>}</p>
      <article className="article">
        <h1>{a.title}</h1>
        {a.dek && <p className="lede">{a.dek}</p>}
        <p className="meta">{a.author && `${a.author}, `}{fmtDate(a.published_at, { month: "long", day: "numeric", year: "numeric" })}</p>
        {a.cover_url && <img src={a.cover_url} alt="" style={{ borderRadius: 8, margin: "20px 0" }} />}
        <div className="body" dangerouslySetInnerHTML={{ __html: marked.parse(a.body, { async: false }) as string }} />
        {(a.category === "nutrition" || a.category === "making-weight") && <p className="safety" role="note">{SAFETY_NOTE}</p>}
      </article>
    </div>
  );
}
