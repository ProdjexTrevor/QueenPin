import Link from "next/link";
import { getRankings, getChampions, WEIGHTS } from "@/lib/data";
import { notFound } from "next/navigation";
import { fmtDate, SITE } from "@/lib/site";

export const revalidate = 600;
export const metadata = { title: "Rankings" };

export default async function Rankings({ searchParams }: { searchParams: Promise<{ weight?: string; class?: string }> }) {
  if (!SITE.features.rankings) notFound();
  const sp = await searchParams;
  const weight = WEIGHTS.includes(Number(sp.weight)) ? Number(sp.weight) : null;
  const cls = ["1", "2", "3"].includes(sp.class ?? "") ? Number(sp.class) : null;
  const [{ latest, rows }, champs] = await Promise.all([getRankings(), getChampions("2025-26")]);
  const shown = rows.filter((r) => (!weight || r.weight === weight) && (!cls || r.class === cls));
  const weights = weight ? [weight] : WEIGHTS;
  const href = (w: number | null, c: number | null) => {
    const p = new URLSearchParams();
    if (w) p.set("weight", String(w));
    if (c) p.set("class", String(c));
    const s = p.toString();
    return `/rankings${s ? "?" + s : ""}`;
  };

  return (
    <div className="wrap page">
      <h1>{weight ? `${weight} lbs` : "Rankings"}</h1>
      <p className="lede">Missouri high school girls, ranked by weight class{latest ? `. Last updated ${fmtDate(latest)}.` : "."}</p>

      <ul className="chips" aria-label="Weight class">
        <li><Link href={href(null, cls)} aria-current={!weight ? "true" : undefined}>All weights</Link></li>
        {WEIGHTS.map((w) => <li key={w}><Link href={href(w, cls)} aria-current={weight === w ? "true" : undefined}>{w}</Link></li>)}
      </ul>
      <ul className="chips" aria-label="Class">
        <li><Link href={href(weight, null)} aria-current={!cls ? "true" : undefined}>All classes</Link></li>
        <li><Link href={href(weight, 1)} aria-current={cls === 1 ? "true" : undefined}>Class 1</Link></li>
        <li><Link href={href(weight, 2)} aria-current={cls === 2 ? "true" : undefined}>Class 2</Link></li>
        <li><Link href={href(weight, 3)} aria-current={cls === 3 ? "true" : undefined}>Class 3</Link></li>
      </ul>

      {rows.length === 0 ? (
        <>
          <div className="empty">
            <h2>2026-27 rankings aren&apos;t posted yet</h2>
            <p>The first rankings of the season will appear here once they&apos;re published. Until then, here are the reigning state champions at {weight ? `${weight} lbs` : "each weight"}.</p>
          </div>
          <table style={{ marginTop: 24 }}>
            <thead><tr><th>Weight</th><th>Class</th><th>2026 state champion</th><th>School</th><th className="num">Record</th></tr></thead>
            <tbody>
              {champs.filter((r) => weights.includes(r.weight) && (!cls || r.event?.class === cls)).map((r) => (
                <tr key={r.weight + "-" + r.event?.class}>
                  <td><strong>{r.weight}</strong></td>
                  <td>{r.event?.class}</td>
                  <td>{r.wrestler && <Link href={`/wrestlers/${r.wrestler.slug}`}>{r.wrestler.name}</Link>}</td>
                  <td>{r.school && <Link href={`/high-school/${r.school.slug}`}>{r.school.name}</Link>}</td>
                  <td className="num">{r.record}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        weights.map((w) => {
          const list = shown.filter((r) => r.weight === w);
          if (!list.length) return null;
          return (
            <section key={w} style={{ marginBottom: 32 }}>
              {!weight && <h2>{w} lbs</h2>}
              <table>
                <thead><tr><th className="num">#</th><th>Wrestler</th><th>School</th><th>Class</th><th className="num">Record</th><th>Note</th></tr></thead>
                <tbody>
                  {list.map((r) => (
                    <tr key={`${r.class}-${r.rank}-${r.wrestler?.slug}`} className={r.rank === 1 ? "place-1" : undefined}>
                      <td className="num"><strong>{r.rank}</strong></td>
                      <td>{r.wrestler ? <Link href={`/wrestlers/${r.wrestler.slug}`}>{r.wrestler.name}</Link> : "—"}</td>
                      <td>{r.school ? <Link href={`/high-school/${r.school.slug}`}>{r.school.name}</Link> : ""}</td>
                      <td>{r.class ?? ""}</td>
                      <td className="num">{r.record}</td>
                      <td className="meta">{r.note}{r.source_url && <> <a href={r.source_url}>{r.source_name ?? "Source"}</a></>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          );
        })
      )}
    </div>
  );
}
