import Link from "next/link";
import type { Result } from "@/lib/data";
import { howWon } from "@/lib/site";

// A finals bout drawn like a bracket line: winner on top, runner-up below.
export default function Bout({ r }: { r: Result }) {
  return (
    <div className="bout">
      <div className="wt">{r.weight}</div>
      <div className="lines">
        <div className="line">
          <span className="win">
            {r.wrestler ? <Link href={`/wrestlers/${r.wrestler.slug}`}>{r.wrestler.name}</Link> : "—"}
            {r.school && <>, <Link href={`/high-school/${r.school.slug}`}>{r.school.name}</Link></>}
            {r.record && <span className="meta"> ({r.record})</span>}
          </span>
          <span className="how">{howWon(r.result_type, r.score)}</span>
        </div>
        {r.opponent_name && (
          <div className="line">
            <span className="lose">
              {r.opponent_name}
              {r.opponent_school && `, ${r.opponent_school}`}
              {r.opponent_record && ` (${r.opponent_record})`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
