import { notFound } from "next/navigation";
import { marked } from "marked";
import { getArticle } from "@/lib/data";
import { fmtDate } from "@/lib/site";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  return { title: a?.title ?? "Story", description: a?.dek ?? undefined };
}

export default async function Story({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  return (
    <div className="wrap page">
      <article className="article">
        <h1>{a.title}</h1>
        {a.dek && <p className="lede">{a.dek}</p>}
        <p className="meta">{a.author && `${a.author}, `}{fmtDate(a.published_at, { month: "long", day: "numeric", year: "numeric" })}</p>
        {a.cover_url && <img src={a.cover_url} alt="" style={{ borderRadius: 8, margin: "20px 0" }} />}
        <div className="body" dangerouslySetInnerHTML={{ __html: marked.parse(a.body, { async: false }) as string }} />
      </article>
    </div>
  );
}
