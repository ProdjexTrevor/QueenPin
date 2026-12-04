import Link from "next/link";
import { notFound } from "next/navigation";
import Bout from "@/components/Bout";
import { getEvent, getEventResults } from "@/lib/data";
import { fmtRange } from "@/lib/site";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const e = await getEvent((await params).slug);
  return { title: e?.name ?? "Event" };
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();
  const { results, teams } = await getEventResults(slug);
  const finals = results.filter((r) => r.place === 1);
  const others = results.filter((r) => r.place && r.place > 2);

  return (
    <div className="wrap page">
      <p className="meta"><Link href="/results">Results</Link></p>
      <h1>{event.name}</h1>
      <p className="lede">
        {[fmtRange(event.start_date, event.end_date), event.location].filter(Boolean).join(", ")}
        {event.source_url && <> Official results: <a href={event.source_url}>{event.source_name ?? "source"}</a>.</>}
      </p>

      {event.status === "upcoming" && (
        <div className="empty"><h2>This event hasn&apos;t happened yet</h2><p>Brackets and results will be posted here as the tournament runs.</p></div>
      )}

      {teams.length > 0 && (
        <section style={{ margin: "28px 0 40px" }}>
          <h2>Team standings</h2>
          <table style={{ maxWidth: 560 }}>
            <thead><tr><th className="num">Place</th><th>School</th><th className="num">Points</th></tr></thead>
            <tbody>
              {teams.map((t, i) => (
                <tr key={i} className={t.place === 1 ? "place-1" : undefined}>
                  <td className="num">{t.place}</td>
                  <td>{t.school && <Link href={`/high-school/${t.school.slug}`}>{t.school.name}</Link>}</td>
                  <td className="num">{t.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {finals.length > 0 && (
        <section>
          <h2>Championship finals</h2>
          <div className="bouts-2">{finals.map((r) => <Bout key={r.weight} r={r} />)}</div>
        </section>
      )}

      {others.length > 0 && (
        <section style={{ marginTop: 40 }}>
          <h2>Other placers</h2>
          <table>
            <thead><tr><th>Weight</th><th className="num">Place</th><th>Wrestler</th><th>School</th></tr></thead>
            <tbody>
              {others.map((r, i) => (
                <tr key={i}><td>{r.weight}</td><td className="num">{r.place}</td><td>{r.wrestler && <Link href={`/wrestlers/${r.wrestler.slug}`}>{r.wrestler.name}</Link>}</td><td>{r.school && <Link href={`/high-school/${r.school.slug}`}>{r.school.name}</Link>}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {event.status !== "upcoming" && finals.length === 0 && teams.length > 0 && (
        <p className="meta" style={{ marginTop: 20 }}>Individual results for this year haven&apos;t been added yet. See the <a href={event.source_url ?? "#"}>official MSHSAA records</a>.</p>
      )}
    </div>
  );
}
