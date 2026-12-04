import Link from "next/link";
import { dbConnected, query } from "@/lib/db";
import { isEditor, editingEnabled } from "@/lib/auth";
import { SITE } from "@/lib/site";
import { CATEGORIES, NEWS_TABS } from "@/lib/resources";
import * as A from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editor", robots: { index: false } };

const TABS = [
  ["articles", "Stories"],
  ...(SITE.features.rankings ? ([["rankings", "Rankings"]] as const) : []),
  ["tournaments", "Tournaments"],
  ["results", "Results"],
  ["resources", "Resource links"],
  ["feeds", "News sources"],
  ["products", "Shop"],
  ["schools", "Schools"],
] as const;

export default async function Admin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const flash = sp.ok ? <div className="notice ok" role="status">{sp.ok}</div> : sp.err ? <div className="notice" role="alert">{sp.err}</div> : null;

  if (!dbConnected || !editingEnabled()) {
    return (
      <div className="wrap page">
        <h1>Editor</h1>
        <div className="empty">
          <h2>Editing isn&apos;t switched on yet</h2>
          <p>{!dbConnected ? "The database isn't connected, so the site is showing starter data." : "Set ADMIN_PASSWORD in the site's environment settings to turn on the editor."}</p>
        </div>
      </div>
    );
  }

  if (!(await isEditor())) {
    return (
      <div className="wrap page" style={{ maxWidth: 520 }}>
        <h1>Editor sign-in</h1>
        {flash}
        <form action={A.signIn} className="stack">
          <label>Password<input type="password" name="password" required autoComplete="current-password" /></label>
          <button className="btn">Sign in</button>
        </form>
      </div>
    );
  }

  const tab = (TABS.find(([k]) => k === sp.tab)?.[0] ?? "articles") as string;
  const edit = sp.edit;

  return (
    <div className="wrap page">
      <div className="head-row"><h1>Editor</h1><form action={A.signOut}><button className="btn ghost small">Sign out</button></form></div>
      <div className="admin-grid">
        <nav aria-label="Editor sections">{TABS.map(([k, l]) => <Link key={k} href={`/admin?tab=${k}`} aria-current={tab === k ? "true" : undefined}>{l}</Link>)}</nav>
        <div>
          {flash}
          {tab === "articles" && <Articles edit={edit} />}
          {tab === "rankings" && SITE.features.rankings && <Rankings />}
          {tab === "results" && <Results />}
          {tab === "tournaments" && <Tournaments />}
          {tab === "resources" && <ResourceLinks />}
          {tab === "feeds" && <Feeds />}
          {tab === "products" && <Products edit={edit} />}
          {tab === "schools" && <Schools edit={edit} />}
        </div>
      </div>
    </div>
  );
}

async function Articles({ edit }: { edit?: string }) {
  const list = await query(`select id, slug, title, status, category, published_at from articles order by published_at desc`);
  const cur = edit ? (await query(`select * from articles where id = $1`, [edit]))[0] : null;
  return (
    <>
      <h2>{cur ? "Edit story" : "Write a story"}</h2>
      <form action={A.saveArticle} className="stack" key={cur?.id ?? "new"}>
        {cur && <input type="hidden" name="id" value={cur.id} />}
        <label>Headline<input name="title" defaultValue={cur?.title} required /></label>
        <label>Summary <span className="hint">One sentence shown in lists.</span><input name="dek" defaultValue={cur?.dek ?? ""} /></label>
        <label>Story <span className="hint">Markdown: ## for subheads, **bold**, [link text](https://…), - for lists.</span><textarea name="body" rows={14} defaultValue={cur?.body ?? ""} required /></label>
        <label>Section<select name="category" defaultValue={cur?.category ?? ""}><option value="">News</option>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>Resources: {c.name}</option>)}</select></label>
        <div className="row">
          <label>Byline<input name="author" defaultValue={cur?.author ?? ""} /></label>
          <label>Cover image link<input name="cover_url" type="url" defaultValue={cur?.cover_url ?? ""} /></label>
          <label>Web address <span className="hint">Leave blank to use the headline.</span><input name="slug" defaultValue={cur?.slug ?? ""} /></label>
        </div>
        <div className="row">
          <button className="btn" name="publish" value="1">Publish</button>
          <button className="btn ghost">Save draft</button>
        </div>
      </form>
      <h2>All stories</h2>
      <ul className="rowlist">
        {(list ?? []).map((a: any) => (
          <li key={a.id}>
            <span><strong>{a.title}</strong> <span className="meta">{a.status === "draft" ? "Draft" : "Published"}, {CATEGORIES.find((c) => c.slug === a.category)?.name ?? "News"}</span></span>
            <span>
              <Link href={`/admin?tab=articles&edit=${a.id}`}>Edit</Link>{" "}
              <form action={A.deleteArticle} className="inline"><input type="hidden" name="id" value={a.id} /><button className="btn danger small">Delete</button></form>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function Rankings() {
  return (
    <>
      <h2>Post rankings</h2>
      <p className="meta">Paste a spreadsheet as CSV. New wrestlers and schools are created automatically. Each import is one ranking release; the site shows the newest release.</p>
      <form action={A.importRankings} className="stack">
        <div className="row">
          <label>Release date<input type="date" name="published_on" /></label>
          <label>Source name <span className="hint">Optional</span><input name="source_name" /></label>
          <label>Source link <span className="hint">Optional</span><input name="source_url" type="url" /></label>
        </div>
        <label>Rankings CSV<textarea className="code" name="csv" required defaultValue={"season,class,weight,rank,wrestler,school,record,note\n2026-27,1,100,1,Jane Doe,Kearney,12-0,\n"} /></label>
        <button className="btn">Import rankings</button>
      </form>
    </>
  );
}

function Results() {
  return (
    <>
      <h2>Add an event and its results</h2>
      <p className="meta">If an event with this name already exists, the rows are added to it. Paste results exported from a bracket site or typed into a spreadsheet.</p>
      <form action={A.importResults} className="stack">
        <label>Event name<input name="name" required placeholder="2027 Kearney Lady Bulldog Invitational" /></label>
        <div className="row">
          <label>Season<input name="season" placeholder="2026-27" /></label>
          <label>Type<select name="level" defaultValue="tournament"><option value="tournament">Tournament</option><option value="dual">Dual</option><option value="district">District</option><option value="state">State</option><option value="national">National</option></select></label>
          <label>Class<select name="class" defaultValue=""><option value="">Open</option><option value="1">Class 1</option><option value="2">Class 2</option><option value="3">Class 3</option></select></label>
        </div>
        <div className="row">
          <label>Start date<input type="date" name="start_date" /></label>
          <label>End date<input type="date" name="end_date" /></label>
          <label>Location<input name="location" /></label>
        </div>
        <div className="row">
          <label>Source name<input name="source_name" placeholder="Trackwrestling" /></label>
          <label>Source link<input name="source_url" type="url" /></label>
        </div>
        <label>Individual results CSV<textarea className="code" name="csv" defaultValue={"weight,place,wrestler,school,record,opponent,opponent_school,opponent_record,result,score\n"} /></label>
        <label>Team scores CSV <span className="hint">Optional</span><textarea className="code" name="teams" defaultValue={"place,school,points\n"} /></label>
        <button className="btn">Save event</button>
      </form>
    </>
  );
}

async function Feeds() {
  const [sources, items] = await Promise.all([
    query(`select * from feed_sources order by name`),
    query(`select i.link, i.title, i.hidden, i.published_at, json_build_object('name', f.name) as source from feed_items i left join feed_sources f on f.id = i.source_id order by i.published_at desc nulls last limit 40`),
  ]);
  return (
    <>
      <h2>News sources</h2>
      <p className="meta">The news reader checks these feeds every morning and adds new headlines to the News page. Keywords limit a general feed to matching stories; leave them blank to take everything.</p>
      <form action={A.ingestNow} style={{ margin: "12px 0 20px" }}><button className="btn">Check for new headlines now</button></form>
      <ul className="rowlist">
        {(sources ?? []).map((s: any) => (
          <li key={s.id}>
            <span>
              <strong>{s.name}</strong> <span className="meta">{[...NEWS_TABS, ...CATEGORIES].find((t) => t.slug === s.tab)?.name}, {s.keywords?.length ? `keywords: ${s.keywords.join(", ")}` : "all stories"}</span>
              <br /><span className="meta">{s.last_fetched_at ? `Last checked ${new Date(s.last_fetched_at).toLocaleString("en-US", { timeZone: "America/Chicago" })}` : "Not checked yet"}{s.last_error && `. Last error: ${s.last_error}`}</span>
            </span>
            <form action={A.toggleFeed}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="active" value={String(!s.active)} /><button className="btn ghost small">{s.active ? "Pause" : "Resume"}</button></form>
          </li>
        ))}
      </ul>
      <h3 style={{ marginTop: 28 }}>Add a source</h3>
      <form action={A.addFeed} className="stack">
        <div className="row">
          <label>Name<input name="name" required /></label>
          <label>Feed address (RSS or Atom)<input name="url" type="url" required /></label>
        </div>
        <div className="row">
          <label>Website<input name="site_url" type="url" /></label>
          <label>Keywords <span className="hint">Comma-separated</span><input name="keywords" placeholder="girls, women" /></label>
          <label>Show in<select name="tab" defaultValue="girls">{NEWS_TABS.map((t) => <option key={t.slug} value={t.slug}>News: {t.name}</option>)}{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>Resources: {c.name}</option>)}</select></label>
        </div>
        <button className="btn">Add source</button>
      </form>
      <h3>Recent headlines</h3>
      <ul className="rowlist">
        {(items ?? []).map((i: any) => (
          <li key={i.link}>
            <span style={{ opacity: i.hidden ? 0.5 : 1 }}><a href={i.link}>{i.title}</a> <span className="meta">{i.source?.name}</span></span>
            <form action={A.hideFeedItem}><input type="hidden" name="link" value={i.link} /><input type="hidden" name="hidden" value={String(!i.hidden)} /><button className="btn ghost small">{i.hidden ? "Show" : "Hide"}</button></form>
          </li>
        ))}
      </ul>
    </>
  );
}

async function Products({ edit }: { edit?: string }) {
  const list = await query(`select * from products order by sort`);
  const cur = edit ? list?.find((p: any) => p.id === edit) : null;
  return (
    <>
      <h2>{cur ? "Edit product" : "Add a product"}</h2>
      <p className="meta">Paste your affiliate link as the product link. The Shop page labels these links and tells visitors the site may earn a commission.</p>
      <form action={A.saveProduct} className="stack" key={cur?.id ?? "new"}>
        {cur && <input type="hidden" name="id" value={cur.id} />}
        <div className="row">
          <label>Product name<input name="name" required defaultValue={cur?.name} /></label>
          <label>Brand<input name="brand" defaultValue={cur?.brand ?? ""} /></label>
          <label>Category<input name="category" defaultValue={cur?.category ?? ""} placeholder="Shoes, Headgear, Singlets" /></label>
        </div>
        <div className="row">
          <label>Product link<input name="url" type="url" required defaultValue={cur?.url} /></label>
          <label>Store name<input name="retailer" defaultValue={cur?.retailer ?? ""} /></label>
        </div>
        <div className="row">
          <label>Image link<input name="image_url" type="url" defaultValue={cur?.image_url ?? ""} /></label>
          <label>Price text <span className="hint">Optional</span><input name="price_text" defaultValue={cur?.price_text ?? ""} /></label>
          <label>Order<input name="sort" type="number" defaultValue={cur?.sort ?? 100} /></label>
        </div>
        <label>Why we like it<textarea name="blurb" rows={3} defaultValue={cur?.blurb ?? ""} /></label>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" name="featured" defaultChecked={cur?.featured} style={{ width: "auto" }} /> Feature on the home page</label>
        <button className="btn">Save product</button>
      </form>
      <ul className="rowlist">
        {(list ?? []).map((p: any) => (
          <li key={p.id}>
            <span><strong>{p.brand}</strong> {p.name} <span className="meta">{p.retailer}</span></span>
            <span><Link href={`/admin?tab=products&edit=${p.id}`}>Edit</Link>{" "}
              <form action={A.deleteProduct} className="inline"><input type="hidden" name="id" value={p.id} /><button className="btn danger small">Remove</button></form></span>
          </li>
        ))}
      </ul>
    </>
  );
}

async function Schools({ edit }: { edit?: string }) {
  const list = await query(`select * from schools order by name`);
  const cur = edit ? list?.find((s: any) => s.id === edit) : null;
  return (
    <>
      <h2>Schools</h2>
      <p className="meta">Schools are created automatically when results mention them. Pick a school to fill in its city or website.</p>
      <details style={{ margin: "12px 0 20px" }}>
        <summary><strong>Update classes and districts for a new season</strong></summary>
        <form action={A.importAssignments} className="stack" style={{ marginTop: 12 }}>
          <p className="meta">Copy MSHSAA&apos;s Class and District Assignments list for girls&apos; wrestling into a spreadsheet, then paste it here. Schools not already listed are added.</p>
          <label>Season<input name="season" placeholder="2027-28" required /></label>
          <label>Assignments CSV<textarea className="code" name="csv" required defaultValue={"class,district,school\n1,1,Bishop DuBourg\n"} /></label>
          <button className="btn">Update assignments</button>
        </form>
      </details>
      {cur && (
        <form action={A.saveSchool} className="stack">
          <input type="hidden" name="id" value={cur.id} />
          <div className="row">
            <label>Name<input name="name" defaultValue={cur.name} required /></label>
            <label>City<input name="city" defaultValue={cur.city ?? ""} /></label>
            <label>Website<input name="website" type="url" defaultValue={cur.website ?? ""} /></label>
          </div>
          <div className="row">
            <label>Class<select name="class" defaultValue={cur.class ?? ""}><option value="">Unknown</option><option value="1">Class 1</option><option value="2">Class 2</option><option value="3">Class 3</option></select></label>
            <label>Class season<input name="class_season" defaultValue={cur.class_season ?? ""} placeholder="2026-27" /></label>
            <label>District<input name="district" defaultValue={cur.district ?? ""} /></label>
          </div>
          <button className="btn">Save school</button>
        </form>
      )}
      <ul className="schools">
        {(list ?? []).map((s: any) => <li key={s.id}><Link href={`/admin?tab=schools&edit=${s.id}`}>{s.name}</Link><span className="cls">{s.class ? `Class ${s.class}` : ""}</span></li>)}
      </ul>
    </>
  );
}

async function Tournaments() {
  const list = await query(`select id, slug, name, status, host, bracket_url, to_char(start_date, 'YYYY-MM-DD') as start_date, to_char(end_date, 'YYYY-MM-DD') as end_date from events where level <> 'state' and coalesce(end_date, start_date) >= current_date - 14 order by start_date`);
  return (
    <>
      <h2>Add a tournament</h2>
      <p className="meta">Paste the event&apos;s Trackwrestling or FloArena link so visitors can open live brackets. Mark it live on the day to highlight it on the home page, then add results under Results when it&apos;s over.</p>
      <form action={A.saveTournament} className="stack">
        <label>Tournament name<input name="name" required placeholder="Lady Bulldog Invitational" /></label>
        <div className="row">
          <label>Start date<input type="date" name="start_date" required /></label>
          <label>End date<input type="date" name="end_date" /></label>
          <label>Class<select name="class" defaultValue=""><option value="">Open</option><option value="1">Class 1</option><option value="2">Class 2</option><option value="3">Class 3</option></select></label>
        </div>
        <div className="row">
          <label>Host school<input name="host" /></label>
          <label>Location<input name="location" placeholder="Kearney High School, Kearney" /></label>
        </div>
        <label>Brackets link (Trackwrestling or FloArena)<input name="bracket_url" type="url" /></label>
        <button className="btn">Add tournament</button>
      </form>
      <details style={{ marginBottom: 24 }}>
        <summary><strong>Add several at once</strong></summary>
        <form action={A.importTournaments} className="stack" style={{ marginTop: 12 }}>
          <label>Tournaments CSV<textarea className="code" name="csv" required defaultValue={"name,start_date,end_date,host,location,bracket_url,class\n"} /></label>
          <button className="btn">Add tournaments</button>
        </form>
      </details>
      <h2>On the calendar</h2>
      <ul className="rowlist">
        {list.map((e: any) => (
          <li key={e.id}>
            <span><strong>{e.name}</strong> <span className="meta">{e.start_date}{e.end_date && e.end_date !== e.start_date ? ` to ${e.end_date}` : ""}, {e.status}{e.bracket_url ? "" : ", no brackets link"}</span></span>
            <span style={{ display: "flex", gap: 6 }}>
              {e.status !== "live" && <form action={A.setTournamentStatus}><input type="hidden" name="id" value={e.id} /><input type="hidden" name="status" value="live" /><button className="btn small">Mark live</button></form>}
              {e.status !== "final" && <form action={A.setTournamentStatus}><input type="hidden" name="id" value={e.id} /><input type="hidden" name="status" value="final" /><button className="btn ghost small">Mark finished</button></form>}
              <form action={A.setTournamentStatus}><input type="hidden" name="id" value={e.id} /><input type="hidden" name="status" value="delete" /><button className="btn danger small">Remove</button></form>
            </span>
          </li>
        ))}
        {list.length === 0 && <li className="meta">No tournaments yet.</li>}
      </ul>
    </>
  );
}

async function ResourceLinks() {
  const list = await query(`select id, category, title, url, source, to_char(checked_on, 'YYYY-MM-DD') as checked_on from resource_links order by category, sort, title`);
  return (
    <>
      <h2>Trusted links</h2>
      <p className="meta">These appear in the sidebar of each Resources category. Check them once a season; mark a category checked after you click through its links.</p>
      <form action={A.addResourceLink} className="stack">
        <div className="row">
          <label>Category<select name="category" required>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
          <label>Title<input name="title" required /></label>
          <label>Order<input name="sort" type="number" defaultValue={100} /></label>
        </div>
        <div className="row">
          <label>Link<input name="url" type="url" required /></label>
          <label>Source<input name="source" placeholder="MSHSAA, NFHS, NCAA" /></label>
        </div>
        <label>Why it&apos;s useful<input name="blurb" /></label>
        <button className="btn">Add link</button>
      </form>
      {CATEGORIES.map((c) => {
        const links = list.filter((l: any) => l.category === c.slug);
        return (
          <section key={c.slug} style={{ marginBottom: 20 }}>
            <div className="head-row" style={{ marginBottom: 4 }}>
              <h3 style={{ margin: 0 }}>{c.name}</h3>
              {links.length > 0 && <form action={A.markLinksChecked}><input type="hidden" name="category" value={c.slug} /><button className="btn ghost small">Mark all checked today</button></form>}
            </div>
            <ul className="rowlist">
              {links.map((l: any) => (
                <li key={l.id}>
                  <span><a href={l.url}>{l.title}</a> <span className="meta">{l.source}{l.checked_on && `, checked ${l.checked_on}`}</span></span>
                  <form action={A.deleteResourceLink}><input type="hidden" name="id" value={l.id} /><button className="btn danger small">Remove</button></form>
                </li>
              ))}
              {links.length === 0 && <li className="meta">No links yet.</li>}
            </ul>
          </section>
        );
      })}
    </>
  );
}
