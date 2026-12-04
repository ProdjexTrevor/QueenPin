import Link from "next/link";
import Bout from "@/components/Bout";
import { getChampions, getTeamChampions, WEIGHTS } from "@/lib/data";

export const revalidate = 600;
export const metadata = { title: "State champions" };

const SEASON = "2025-26";

export default async function Champions({ searchParams }: { searchParams: Promise<{ weight?: string }> }) {
  const sp = await searchParams;
  const weight = WEIGHTS.includes(Number(sp.weight)) ? Number(sp.weight) : null;
  const [champs, teams] = await Promise.all([getChampions(SEASON), getTeamChampions()]);
  const shown = champs.filter((r) => !weight || r.weight === weight);
  const classes = [...new Set(shown.map((r) => r.event?.class ?? 0))].sort();
  const latestTeams = teams.filter((t) => t.event?.season === SEASON).sort((a, b) => (a.event?.class ?? 0) - (b.event?.class ?? 0));

  return (
    <div className="wrap page">
      <h1>{weight ? `${weight}-pound state champions` : "State champions"}</h1>
      <p className="lede">The reigning MSHSAA girls&apos; state champions from the 2026 tournament at Mizzou Arena{weight ? "" : ", at every weight in both classes"}. The 2027 tournament runs February 18–20 at the Hearnes Center.</p>

      <ul className="chips" aria-label="Weight class">
        <li><Link href="/champions" aria-current={!weight ? "true" : undefined}>All weights</Link></li>
        {WEIGHTS.map((w) => <li key={w}><Link href={`/champions?weight=${w}`} aria-current={weight === w ? "true" : undefined}>{w}</Link></li>)}
      </ul>

      {!weight && latestTeams.length > 0 && (
        <div className="trophy">
          {latestTeams.map((t) => (
            <div key={t.event?.slug}>
              <span className="meta">Class {t.event?.class} team champion</span>
              <b>{t.school ? <Link href={`/high-school/${t.school.slug}`}>{t.school.name}</Link> : "—"}</b>
              <span className="meta">{t.points} points</span>
            </div>
          ))}
        </div>
      )}

      <div className={weight ? undefined : "grid-2 even"}>
        {classes.map((c) => (
          <section key={c} style={{ marginBottom: 28 }}>
            <h2>Class {c}</h2>
            {shown.filter((r) => (r.event?.class ?? 0) === c).map((r) => <Bout key={`${c}-${r.weight}`} r={r} />)}
          </section>
        ))}
      </div>

      <p className="meta" style={{ marginTop: 24 }}>
        Full brackets and team scores are on the <Link href="/results/2026-mshsaa-girls-state-class-1">Class 1</Link> and <Link href="/results/2026-mshsaa-girls-state-class-2">Class 2</Link> results pages.
        {" "}Starting in 2026-27, girls&apos; state has three classes.
      </p>
    </div>
  );
}
