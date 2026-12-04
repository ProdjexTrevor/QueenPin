import Link from "next/link";
import type { TeamScore } from "@/lib/data";

// Every girls' state team title since MSHSAA started the sport, one column per year.
export default function TitleTimeline({ teams }: { teams: TeamScore[] }) {
  const years = [...new Set(teams.map((t) => t.event?.season ?? ""))].filter(Boolean).sort();
  return (
    <div className="timeline" role="list">
      {years.map((season) => {
        const yr = "20" + season.slice(-2);
        const champs = teams.filter((t) => t.event?.season === season).sort((a, b) => (a.event?.class ?? 0) - (b.event?.class ?? 0));
        return (
          <div className="tl-year" role="listitem" key={season}>
            <span className="tl-label">{yr}</span>
            {champs.map((t) => (
              <Link key={t.event?.slug} href={`/results/${t.event?.slug}`} className={`tl-champ c${t.event?.class ?? 0}`}>
                {t.event?.class && <small>Class {t.event.class}</small>}
                {t.school?.name}
              </Link>
            ))}
          </div>
        );
      })}
    </div>
  );
}
