import Link from "next/link";
import { WEIGHTS } from "@/lib/data";

export const metadata = { title: "Guide" };

export default function Guide() {
  return (
    <div className="wrap page">
      <h1>Guide to girls&apos; wrestling in Missouri</h1>
      <p className="lede">How the season works, what the weight classes are, and where wrestling can take you after high school.</p>
      <div className="guide" style={{ marginTop: 32 }}>
        <nav aria-label="On this page">
          <a href="#weights">Weight classes</a>
          <a href="#season">The season</a>
          <a href="#start">Getting started</a>
          <a href="#college">After high school</a>
          <a href="#follow">Following along</a>
        </nav>
        <div>
          <section id="weights">
            <h2>Weight classes</h2>
            <p>Missouri uses the 14 girls&apos; weight classes set by the National Federation of State High School Associations, which took effect in the 2023-24 season. Tap a weight to see its state champions.</p>
            <div className="weights">{WEIGHTS.map((w) => <Link key={w} href={`/champions?weight=${w}`}>{w}</Link>)}</div>
            <p>Weights are in pounds. A wrestler competes at the class she weighs in for, and MSHSAA&apos;s weight management program sets the lowest weight each wrestler is allowed to reach during the season.</p>
          </section>
          <section id="season">
            <h2>The season</h2>
            <p>MSHSAA sanctioned girls&apos; wrestling in 2018-19. It ran in two classes from 2023 through 2025-26, and grows to three classes in 2026-27, with 240 teams split by enrollment. The season builds to district tournaments, where wrestlers qualify for state.</p>
            <ol className="steps">
              <li><strong>Regular season.</strong> Duals and tournaments from late fall through winter. Coaches post match results on Trackwrestling.</li>
              <li><strong>Districts.</strong> Each class is split into four districts, and top finishers at each weight move on to state. See every school&apos;s district on the <Link href="/high-school">high school page</Link>.</li>
              <li><strong>State.</strong> In 2027 the girls get their own weekend for the first time: February 18–20 at the Hearnes Center in Columbia.</li>
            </ol>
            <p>MSHSAA posts class and district assignments, the wrestling manual and the state schedule on its <a href="https://www.mshsaa.org/Activities/Info/Wrestling.aspx">wrestling page</a>.</p>
          </section>
          <section id="start">
            <h2>Getting started</h2>
            <p>No experience is required to join a high school team. Most programs welcome first-year wrestlers in any grade, and plenty of state medalists started in high school.</p>
            <ul>
              <li>Talk to your school&apos;s wrestling coach or activities director. If your school doesn&apos;t have a girls&apos; team, ask whether you can join a co-op program with a nearby school.</li>
              <li>You&apos;ll need a sports physical, wrestling shoes and headgear. The team usually provides the singlet.</li>
              <li>Clubs affiliated with USA Wrestling run spring and summer freestyle seasons for younger and off-season wrestlers.</li>
            </ul>
            <p>See our <Link href="/shop">gear picks</Link> for shoes built for girls.</p>
          </section>
          <section id="college">
            <h2>After high school</h2>
            <p>Women&apos;s wrestling became the NCAA&apos;s 91st championship sport in January 2025. The first NCAA women&apos;s championships were held in March 2026 in Coralville, Iowa, and McKendree won the team title. McKendree is just across the state line in Lebanon, Illinois.</p>
            <p>College wrestling for women uses freestyle rules, the same style as the Olympics, so off-season freestyle experience helps.</p>
          </section>
          <section id="follow">
            <h2>Following along</h2>
            <ul>
              <li><a href="https://www.mshsaa.org/Activities/Info/Wrestling.aspx">MSHSAA</a> posts official state results and records.</li>
              <li><a href="https://www.trackwrestling.com/">Trackwrestling</a> hosts brackets and live scoring for most Missouri tournaments.</li>
              <li><a href="https://www.flowrestling.org/">FloWrestling</a> streams many events, including the state finals.</li>
              <li><Link href="/news">Our news page</Link> collects girls&apos; wrestling headlines from Missouri and national outlets.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
