import Link from "next/link";
import { notFound } from "next/navigation";
import { getWrestler } from "@/lib/data";
import { fmtDate, howWon, SITE } from "@/lib/site";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const d = await getWrestler((await params).slug);
  return { title: d?.wrestler.name ?? "Wrestler" };
}

export default async function WrestlerPage({ params }: { params: Promise<{ slug: string }> }) {
  const d = await getWrestler((await params).slug);
  if (!d) notFound();
  const { wrestler, results, rankings } = d;
  return (
    <>
    <header className="profile">
      <div className="wrap">
        <div>
          <h1>{wrestler.name}</h1>
          <p>
            {wrestler.school && <Link href={`/high-school/${wrestler.school.slug}`}>{wrestler.school.name}</Link>}
            {wrestler.grad_year && `, class of ${wrestler.grad_year}`}
          </p>
        </div>
        {results[0] && (
          <div className="badge">
            <b>{results[0].weight}</b>
            <span>{results[0].place === 1 ? "State champion" : results[0].place === 2 ? "State runner-up" : "State placer"}, {results[0].event?.season}</span>
          </div>
        )}
      </div>
    </header>
    <div className="wrap page">
      <div className={SITE.features.rankings ? "grid-2" : undefined}>
        <section>
          <h2>State results</h2>
          {results.length ? (
            <ul className="rowlist">
              {results.map((r, i) => (
                <li key={i}>
                  <span>
                    <strong>{r.place === 1 ? "State champion" : r.place === 2 ? "State runner-up" : `Placed ${r.place}`}</strong> at {r.weight} lbs
                    <br />
                    <span className="meta">
                      <Link href={`/results/${r.event?.slug}`}>{r.event?.name}</Link>
                      {r.opponent_name && <>{r.place === 1 ? ", beat " : ", lost to "}{r.opponent_name} ({r.opponent_school}), {howWon(r.result_type, r.score).toLowerCase()}</>}
                    </span>
                  </span>
                  {r.record && <span className="meta">{r.record}</span>}
                </li>
              ))}
            </ul>
          ) : <p className="meta">No state results yet.</p>}
        </section>
        {SITE.features.rankings && (
          <aside>
            <h2>Rankings</h2>
            {rankings.length ? (
              <ul className="rowlist">{rankings.map((r, i) => <li key={i}><span><strong>No. {r.rank}</strong> at {r.weight}</span><span className="meta">{fmtDate(r.published_on)}</span></li>)}</ul>
            ) : <p className="meta">Not ranked yet this season.</p>}
          </aside>
        )}
      </div>
    </div>
    </>
  );
}
