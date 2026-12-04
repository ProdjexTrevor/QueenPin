import Link from "next/link";
import { getUpcomingEvents } from "@/lib/data";
import { fmtRange } from "@/lib/site";

export const revalidate = 300;
export const metadata = { title: "Tournaments" };

const weekEnd = () => {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Chicago" }));
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  return d.toLocaleDateString("en-CA");
};

export default async function Tournaments() {
  const events = await getUpcomingEvents();
  const sunday = weekEnd();
  const thisWeek = events.filter((e) => (e.start_date ?? "") <= sunday);
  const later = events.filter((e) => (e.start_date ?? "") > sunday);

  const list = (rows: typeof events) => (
    <ul className="rowlist">
      {rows.map((e) => (
        <li key={e.slug} className={e.status === "live" ? "is-live" : undefined}>
          <span>
            {e.status === "live" && <span className="live">Live now</span>}
            <strong>{e.name}</strong>
            <br />
            <span className="meta">{[fmtRange(e.start_date, e.end_date), e.host && `hosted by ${e.host}`, e.location].filter(Boolean).join(", ")}</span>
          </span>
          {e.bracket_url ? (
            <a className="btn small" href={e.bracket_url} target="_blank" rel="noopener">Brackets and live scoring</a>
          ) : (
            <Link className="meta" href={`/results/${e.slug}`}>Event page</Link>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="wrap page">
      <h1>Tournaments</h1>
      <p className="lede">Missouri girls&apos; tournaments coming up. Brackets and live scoring open on Trackwrestling, and final results are posted here after each event.</p>
      <section style={{ marginBottom: 36 }}>
        <h2>This week</h2>
        {thisWeek.length ? list(thisWeek) : <p className="meta">No tournaments on the calendar this week.</p>}
      </section>
      <section>
        <h2>Coming up</h2>
        {later.length ? list(later) : <p className="meta">Nothing else on the calendar yet.</p>}
      </section>
      <p className="meta" style={{ marginTop: 28 }}>Hosting a girls&apos; tournament? Coaches can send the date and Trackwrestling link to get it listed. Past events are on the <Link href="/results">Results</Link> page.</p>
    </div>
  );
}
