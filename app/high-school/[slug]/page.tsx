import Link from "next/link";
import { notFound } from "next/navigation";
import { getSchool } from "@/lib/data";
import { howWon } from "@/lib/site";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const d = await getSchool((await params).slug);
  return { title: d ? `${d.school.name} girls wrestling` : "School" };
}

const ord = (n: number) => n + (["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? "th");

export default async function SchoolPage({ params }: { params: Promise<{ slug: string }> }) {
  const d = await getSchool((await params).slug);
  if (!d) notFound();
  const { school, results, teams, wrestlers } = d;
  const titles = teams.filter((t) => t.place === 1).length;
  const champs = results.filter((r) => r.place === 1).length;
  const finishes = [...teams].sort((a, b) => (b.event?.season ?? "").localeCompare(a.event?.season ?? ""));

  return (
    <div className="wrap page">
      <p className="meta"><Link href="/high-school">High school</Link></p>
      <h1>{school.name}</h1>
      <p className="lede">
        {school.class ? `Class ${school.class} (${school.class_season})` : "Missouri high school girls' wrestling"}
        {school.district && `, District ${school.district}`}
        {school.city && `, ${school.city}`}
      </p>
      <div className="trophy">
        <div><b>{titles}</b>state team titles</div>
        <div><b>{champs}</b>individual champions</div>
        <div><b>{finishes.length}</b>top-four team finishes</div>
      </div>

      <div className="grid-2">
        <div>
          {results.length > 0 && (
            <section style={{ marginBottom: 32 }}>
              <h2>State finalists</h2>
              <table>
                <thead><tr><th>Season</th><th>Weight</th><th>Wrestler</th><th>Finish</th></tr></thead>
                <tbody>
                  {results.sort((a, b) => (b.event?.season ?? "").localeCompare(a.event?.season ?? "") || a.weight - b.weight).map((r, i) => (
                    <tr key={i} className={r.place === 1 ? "place-1" : undefined}>
                      <td>{r.event?.season}</td>
                      <td>{r.weight}</td>
                      <td>{r.wrestler && <Link href={`/wrestlers/${r.wrestler.slug}`}>{r.wrestler.name}</Link>}</td>
                      <td>{r.place === 1 ? `Champion, ${howWon(r.result_type, r.score).toLowerCase()}` : r.place ? ord(r.place) : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          {finishes.length > 0 && (
            <section>
              <h2>Team finishes at state</h2>
              <ul className="rowlist">
                {finishes.map((t, i) => (
                  <li key={i}>
                    <Link href={`/results/${t.event?.slug}`}>{t.event?.name}</Link>
                    <span><strong>{t.place ? ord(t.place) : ""}</strong> <span className="meta">{t.points} pts</span></span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <aside>
          <h2>Wrestlers</h2>
          {wrestlers.length ? (
            <ul className="rowlist">{wrestlers.map((w: any) => <li key={w.slug}><Link href={`/wrestlers/${w.slug}`}>{w.name}</Link>{w.grad_year && <span className="meta">Class of {w.grad_year}</span>}</li>)}</ul>
          ) : (
            <p className="meta">No wrestlers listed yet. Coaches can send rosters to get every girl on the team a profile.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
