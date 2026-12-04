import Link from "next/link";
import TitleTimeline from "@/components/TitleTimeline";
import { getSchools, getTeamChampions } from "@/lib/data";

export const revalidate = 600;
export const metadata = { title: "High school" };

export default async function HighSchool() {
  const [schools, titles] = await Promise.all([getSchools(), getTeamChampions()]);
  const count = (slug: string) => titles.filter((t) => t.school?.slug === slug).length;
  const classes = [1, 2, 3].map((c) => {
    const inClass = schools.filter((s) => s.class === c);
    const districts = [...new Set(inClass.map((s) => s.district ?? ""))].sort();
    return { c, count: inClass.length, districts: districts.map((d) => ({ d, list: inClass.filter((s) => (s.district ?? "") === d) })) };
  });
  const other = schools.filter((s) => !s.class);
  return (
    <div className="wrap page">
      <h1>High school</h1>
      <p className="lede">All {schools.length} Missouri programs, with their state titles, medalists and wrestlers. Starting in 2026-27, MSHSAA splits girls&apos; wrestling into three classes by enrollment, with four districts in each.</p>
      <ul className="chips" aria-label="Jump to class">
        {classes.map(({ c, count }) => <li key={c}><a href={`#class-${c}`}>Class {c} ({count})</a></li>)}
      </ul>

      <section style={{ margin: "36px 0 48px" }}>
        <h2>Every state team title</h2>
        <TitleTimeline teams={titles} />
      </section>

      {classes.map(({ c, districts }) => (
        <section key={c} id={`class-${c}`} className="class-block">
          <h2>Class {c}</h2>
          <div className="districts">
            {districts.map(({ d, list }) => (
              <div key={d} className="district">
                <h3>{d ? `District ${d}` : "District not set"}</h3>
                <ul className="rowlist">
                  {list.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/high-school/${s.slug}`}>{s.name}</Link>
                      {count(s.slug) > 0 && <span className="cls">{count(s.slug)} state title{count(s.slug) > 1 ? "s" : ""}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
      {other.length > 0 && (
        <section className="class-block">
          <h2>Other programs</h2>
          <p className="meta">These schools appear in our results but aren&apos;t on MSHSAA&apos;s current girls&apos; wrestling list.</p>
          <ul className="schools">{other.map((s) => <li key={s.slug}><Link href={`/high-school/${s.slug}`}>{s.name}</Link></li>)}</ul>
        </section>
      )}
      <p className="meta">Class and district assignments come from <a href="https://www.mshsaa.org/Activities/ClassAndDistrictAssignments.aspx?alg=79&class=1">MSHSAA&apos;s 2026-27 girls&apos; wrestling list</a>.</p>
    </div>
  );
}
