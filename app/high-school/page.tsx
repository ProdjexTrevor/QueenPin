import Link from "next/link";
import TitleTimeline from "@/components/TitleTimeline";
import { getSchools, getTeamChampions } from "@/lib/data";

export const revalidate = 600;
export const metadata = { title: "High school" };

export default async function HighSchool() {
  const [schools, titles] = await Promise.all([getSchools(), getTeamChampions()]);
  const count = (slug: string) => titles.filter((t) => t.school?.slug === slug).length;
  const groups: [string, typeof schools][] = [
    ["Class 1", schools.filter((s) => s.class === 1)],
    ["Class 2", schools.filter((s) => s.class === 2)],
    ["Class not yet listed", schools.filter((s) => !s.class)],
  ];
  return (
    <div className="wrap page">
      <h1>High school</h1>
      <p className="lede">Every Missouri program in our records, with its state titles, medalists and wrestlers. MSHSAA has split girls into two classes since 2023.</p>

      <section style={{ margin: "36px 0 48px" }}>
        <h2>Every state team title</h2>
        <TitleTimeline teams={titles} />
      </section>

      {groups.map(([label, list]) => list.length > 0 && (
        <section key={label} style={{ marginBottom: 36 }}>
          <h2>{label}</h2>
          <ul className="schools">
            {list.map((s) => (
              <li key={s.slug}>
                <Link href={`/high-school/${s.slug}`}>{s.name}</Link>
                <span className="cls">{count(s.slug) ? `${count(s.slug)} state title${count(s.slug) > 1 ? "s" : ""}` : ""}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="meta">Classes shown are from each school&apos;s most recent state appearance in our records. MSHSAA publishes current class and district assignments on its <a href="https://www.mshsaa.org/Activities/Info/Wrestling.aspx">wrestling page</a>.</p>
    </div>
  );
}
