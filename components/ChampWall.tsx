import Link from "next/link";
import type { Result } from "@/lib/data";

// One tile per weight: the number big, the champion underneath.
export default function ChampWall({ champs }: { champs: Result[] }) {
  return (
    <ol className="wall">
      {champs.map((r) => (
        <li key={r.weight}>
          <span className="w">{r.weight}</span>
          {r.wrestler && <Link href={`/wrestlers/${r.wrestler.slug}`} className="n">{r.wrestler.name}</Link>}
          <span className="s">{r.school?.name}{r.record && r.record.endsWith("-0") ? ", unbeaten" : ""}</span>
        </li>
      ))}
    </ol>
  );
}
