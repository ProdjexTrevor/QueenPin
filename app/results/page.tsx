import Link from "next/link";
import { getEvents } from "@/lib/data";
import { fmtRange } from "@/lib/site";

export const revalidate = 600;
export const metadata = { title: "Results" };

export default async function Results() {
  const events = await getEvents();
  const seasons = [...new Set(events.map((e) => e.season))].sort().reverse();
  return (
    <div className="wrap page">
      <h1>Results</h1>
      <p className="lede">State championships and tournaments, newest first. Each event links to its official source.</p>
      {seasons.map((s) => (
        <section key={s} style={{ marginBottom: 28 }}>
          <h2>{s} season</h2>
          <ul className="rowlist">
            {events.filter((e) => e.season === s).map((e) => (
              <li key={e.slug}>
                <span>
                  <Link href={`/results/${e.slug}`}><strong>{e.name}</strong></Link>
                  <br /><span className="meta">{[fmtRange(e.start_date, e.end_date), e.location].filter(Boolean).join(", ")}</span>
                </span>
                {e.status === "upcoming" ? <span className="ours">Upcoming</span> : e.source_url && <a href={e.source_url} className="meta">{e.source_name ?? "Source"}</a>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
