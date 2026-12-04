"use server";
import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { query, one } from "@/lib/db";
import { isEditor, checkPassword, signOutEditor } from "@/lib/auth";
import { runIngest } from "@/lib/ingest";

const slugify = (s: string) =>
  s.toLowerCase().replace(/['’.]/g, "").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const str = (f: FormData, k: string) => {
  const v = String(f.get(k) ?? "").trim();
  return v === "" ? null : v;
};
const done = (tab: string, msg: string, ok = true): never => redirect(`/admin?tab=${tab}&${ok ? "ok" : "err"}=${encodeURIComponent(msg)}`);
const refresh = () => revalidatePath("/", "layout");

async function guard() {
  if (!(await isEditor())) redirect("/admin");
}

const currentSeason = () => {
  const d = new Date();
  const y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1;
  return `${y}-${String(y + 1).slice(2)}`;
};

// ---------- sign-in ----------
export async function signIn(form: FormData) {
  const ok = await checkPassword(String(form.get("password") ?? ""));
  if (!ok) redirect(`/admin?err=${encodeURIComponent("That password isn't right.")}`);
  redirect("/admin");
}

export async function signOut() {
  await signOutEditor();
  redirect("/admin");
}

// ---------- stories ----------
export async function saveArticle(form: FormData) {
  await guard();
  const title = str(form, "title"), body = str(form, "body");
  if (!title || !body) done("articles", "A story needs a headline and a body.", false);
  const id = str(form, "id");
  const status = form.get("publish") ? "published" : "draft";
  const vals = [str(form, "slug") ?? slugify(title!), title, str(form, "dek"), body, str(form, "author"), str(form, "cover_url"), status, str(form, "category")];
  try {
    if (id) await query(`update articles set slug=$1, title=$2, dek=$3, body=$4, author=$5, cover_url=$6, status=$7, category=$8, updated_at=now(), published_at = case when status='draft' and $7='published' then now() else published_at end where id=$9`, [...vals, id]);
    else await query(`insert into articles (slug, title, dek, body, author, cover_url, status, category) values ($1,$2,$3,$4,$5,$6,$7,$8)`, vals);
  } catch (e: any) {
    done("articles", e.code === "23505" ? "Another story already uses that web address." : e.message, false);
  }
  refresh();
  done("articles", status === "published" ? "Story published." : "Draft saved.");
}

export async function deleteArticle(form: FormData) {
  await guard();
  await query(`delete from articles where id = $1`, [str(form, "id")]);
  refresh();
  done("articles", "Story deleted.");
}

// ---------- shop ----------
export async function saveProduct(form: FormData) {
  await guard();
  const name = str(form, "name"), url = str(form, "url");
  if (!name || !url) done("products", "A product needs a name and a link.", false);
  const id = str(form, "id");
  const vals = [name, url, str(form, "brand"), str(form, "category") ?? "Gear", str(form, "retailer"), str(form, "image_url"), str(form, "price_text"), str(form, "blurb"), Boolean(form.get("featured")), Number(str(form, "sort") ?? 100)];
  if (id) await query(`update products set name=$1, url=$2, brand=$3, category=$4, retailer=$5, image_url=$6, price_text=$7, blurb=$8, featured=$9, sort=$10 where id=$11`, [...vals, id]);
  else await query(`insert into products (name, url, brand, category, retailer, image_url, price_text, blurb, featured, sort) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, vals);
  refresh();
  done("products", "Product saved.");
}

export async function deleteProduct(form: FormData) {
  await guard();
  await query(`delete from products where id = $1`, [str(form, "id")]);
  refresh();
  done("products", "Product removed.");
}

// ---------- news sources ----------
export async function addFeed(form: FormData) {
  await guard();
  const name = str(form, "name"), url = str(form, "url");
  if (!name || !url) done("feeds", "A source needs a name and a feed address.", false);
  const keywords = (str(form, "keywords") ?? "").split(",").map((k) => k.trim()).filter(Boolean);
  try {
    await query(`insert into feed_sources (name, url, site_url, keywords, tab) values ($1,$2,$3,$4,$5)`, [name, url, str(form, "site_url"), keywords, str(form, "tab") ?? "girls"]);
  } catch (e: any) {
    done("feeds", e.code === "23505" ? "That feed is already on the list." : e.message, false);
  }
  done("feeds", "Source added. Check for new headlines to pull its stories.");
}

export async function toggleFeed(form: FormData) {
  await guard();
  await query(`update feed_sources set active = $2 where id = $1`, [str(form, "id"), form.get("active") === "true"]);
  done("feeds", "Source updated.");
}

export async function hideFeedItem(form: FormData) {
  await guard();
  await query(`update feed_items set hidden = $2 where link = $1`, [str(form, "link"), form.get("hidden") === "true"]);
  refresh();
  done("feeds", "Headline updated.");
}

export async function ingestNow() {
  await guard();
  const r = await runIngest();
  refresh();
  const summary = r.sources.map((s: any) => `${s.name}: ${s.added} new${s.error ? ` (error: ${s.error})` : ""}`).join("; ");
  done("feeds", r.ok ? `Checked ${r.sources.length} sources. ${summary}` : r.message, r.ok);
}

export async function setFeedTab(form: FormData) {
  await guard();
  await query(`update feed_sources set tab = $2 where id = $1`, [str(form, "id"), str(form, "tab") ?? "girls"]);
  refresh();
  done("feeds", "Source moved.");
}

// ---------- resource links ----------
export async function addResourceLink(form: FormData) {
  await guard();
  const title = str(form, "title"), url = str(form, "url"), category = str(form, "category");
  if (!title || !url || !category) done("resources", "A link needs a category, a title and an address.", false);
  await query(`insert into resource_links (category, title, url, source, blurb, sort) values ($1,$2,$3,$4,$5,$6)`, [category, title, url, str(form, "source"), str(form, "blurb"), Number(str(form, "sort") ?? 100)]);
  refresh();
  done("resources", "Link added.");
}

export async function deleteResourceLink(form: FormData) {
  await guard();
  await query(`delete from resource_links where id = $1`, [str(form, "id")]);
  refresh();
  done("resources", "Link removed.");
}

export async function markLinksChecked(form: FormData) {
  await guard();
  await query(`update resource_links set checked_on = current_date where category = $1`, [str(form, "category")]);
  done("resources", "Marked as checked today.");
}

// ---------- tournaments ----------
async function addTournament(r: Record<string, string | null>) {
  if (!r.name || !r.start_date) throw new Error("Each tournament needs a name and a start date.");
  const season = (() => { const d = new Date(r.start_date + "T12:00:00"); const y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1; return `${y}-${String(y + 1).slice(2)}`; })();
  await query(
    `insert into events (slug, name, season, level, class, start_date, end_date, host, location, bracket_url, source_name, source_url, status)
     values ($1,$2,$3,'tournament',$4,$5,$6,$7,$8,$9,$10,$9,'upcoming')
     on conflict (slug) do update set start_date = excluded.start_date, end_date = excluded.end_date, host = excluded.host, location = excluded.location, bracket_url = excluded.bracket_url, class = excluded.class`,
    [slugify(r.name), r.name, season, r.class ? Number(r.class) : null, r.start_date, r.end_date || r.start_date, r.host || null, r.location || null, r.bracket_url || null, r.bracket_url ? (r.bracket_url.includes("flowrestling") ? "FloArena" : "Trackwrestling") : null]
  );
}

export async function saveTournament(form: FormData) {
  await guard();
  try {
    await addTournament({ name: str(form, "name"), start_date: str(form, "start_date"), end_date: str(form, "end_date"), host: str(form, "host"), location: str(form, "location"), bracket_url: str(form, "bracket_url"), class: str(form, "class") });
  } catch (e: any) {
    unstable_rethrow(e);
    done("tournaments", e.message, false);
  }
  refresh();
  done("tournaments", "Tournament added to the calendar.");
}

// name,start_date,end_date,host,location,bracket_url,class
export async function importTournaments(form: FormData) {
  await guard();
  const rows = parseCsv(String(form.get("csv") ?? ""));
  let n = 0;
  try {
    for (const r of rows) { if (!r.name) continue; await addTournament(r); n++; }
  } catch (e: any) {
    unstable_rethrow(e);
    done("tournaments", `Stopped after ${n} tournaments: ${e.message}`, false);
  }
  refresh();
  done("tournaments", `Added or updated ${n} tournaments.`);
}

export async function setTournamentStatus(form: FormData) {
  await guard();
  const status = str(form, "status");
  if (status === "delete") await query(`delete from events where id = $1 and level <> 'state' and not exists (select 1 from results where event_id = $1)`, [str(form, "id")]);
  else await query(`update events set status = $2 where id = $1`, [str(form, "id"), status]);
  refresh();
  done("tournaments", status === "live" ? "Marked live. It's highlighted on the home page." : status === "delete" ? "Tournament removed." : "Tournament updated.");
}

// ---------- schools ----------
async function schoolId(name: string, cls?: number | null) {
  const slug = slugify(name);
  const row = await one<{ id: string }>(
    `insert into schools (slug, name, class, class_season) values ($1,$2,$3,$4)
     on conflict (slug) do update set slug = excluded.slug returning id`,
    [slug, name, cls ?? null, cls ? currentSeason() : null]
  );
  return row!.id;
}

async function wrestlerId(name: string, school: string | null) {
  const row = await one<{ id: string }>(
    `insert into wrestlers (slug, name, school_id) values ($1,$2,$3)
     on conflict (slug) do update set school_id = coalesce(wrestlers.school_id, excluded.school_id) returning id`,
    [slugify(name), name, school]
  );
  return row!.id;
}

export async function saveSchool(form: FormData) {
  await guard();
  const id = str(form, "id");
  if (!id) done("schools", "Pick a school to edit.", false);
  const cls = str(form, "class");
  await query(`update schools set name=$2, city=$3, district=$4, website=$5, class=$6, class_season=$7 where id=$1`, [
    id, str(form, "name"), str(form, "city"), str(form, "district"), str(form, "website"), cls ? Number(cls) : null, cls ? str(form, "class_season") ?? currentSeason() : null,
  ]);
  refresh();
  done("schools", "School saved.");
}

// class,district,school — MSHSAA's yearly class and district list
export async function importAssignments(form: FormData) {
  await guard();
  const season = str(form, "season");
  const rows = parseCsv(String(form.get("csv") ?? ""));
  if (!season || !rows.length) done("schools", "Enter the season and paste at least one row.", false);
  let n = 0;
  for (const r of rows) {
    if (!r.school || !r.class) continue;
    await query(
      `insert into schools (slug, name, class, district, class_season) values ($1,$2,$3,$4,$5)
       on conflict (slug) do update set class = excluded.class, district = excluded.district, class_season = excluded.class_season`,
      [slugify(r.school), r.school, Number(r.class), r.district || null, season]
    );
    n++;
  }
  refresh();
  done("schools", `Updated ${n} schools for ${season}.`);
}

// ---------- CSV imports ----------
function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let cur: string[] = [], cell = "", inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') inQ = false;
      else cell += c;
    } else if (c === '"') inQ = true;
    else if (c === "," || c === "\t") { cur.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      cur.push(cell); rows.push(cur); cur = []; cell = "";
    } else cell += c;
  }
  if (cell || cur.length) { cur.push(cell); rows.push(cur); }
  const clean = rows.filter((r) => r.some((c) => c.trim()));
  const head = (clean.shift() ?? []).map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
  return clean.map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? "").trim()])));
}

// season,class,weight,rank,wrestler,school,record,note
export async function importRankings(form: FormData) {
  await guard();
  const rows = parseCsv(String(form.get("csv") ?? ""));
  if (!rows.length) done("rankings", "Paste at least one ranking row under the header line.", false);
  const published = str(form, "published_on") ?? new Date().toISOString().slice(0, 10);
  try {
    for (const r of rows) {
      if (!r.weight || !r.rank || !r.wrestler) throw new Error(`Each row needs weight, rank and wrestler. Check the row for ${r.wrestler || "a blank name"}.`);
    }
    for (const r of rows) {
      const cls = r.class ? Number(r.class) : null;
      const s = r.school ? await schoolId(r.school, cls) : null;
      const w = await wrestlerId(r.wrestler, s);
      await query(
        `insert into rankings (season, published_on, class, weight, rank, wrestler_id, school_id, record, note, source_name, source_url) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [r.season || currentSeason(), published, cls, Number(r.weight), Number(r.rank), w, s, r.record || null, r.note || null, str(form, "source_name"), str(form, "source_url")]
      );
    }
  } catch (e: any) {
    unstable_rethrow(e);
    done("rankings", e.message, false);
  }
  refresh();
  done("rankings", `Imported ${rows.length} rankings dated ${published}.`);
}

// Creates an event (or adds to one with the same name) and imports placements.
// weight,place,wrestler,school,record,opponent,opponent_school,opponent_record,result,score
export async function importResults(form: FormData) {
  await guard();
  const name = str(form, "name");
  if (!name) done("results", "Give the event a name.", false);
  const cls = str(form, "class") ? Number(str(form, "class")) : null;
  const rows = parseCsv(String(form.get("csv") ?? ""));
  const teams = parseCsv(String(form.get("teams") ?? "")).filter((t) => t.school);
  try {
    for (const r of rows) if (!r.weight || !r.wrestler) throw new Error("Each result row needs a weight and a wrestler.");
    const ev = await one<{ id: string }>(
      `insert into events (slug, name, season, level, class, start_date, end_date, location, source_name, source_url, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'final')
       on conflict (slug) do update set slug = excluded.slug returning id`,
      [slugify(name!), name, str(form, "season") ?? currentSeason(), str(form, "level") ?? "tournament", cls, str(form, "start_date"), str(form, "end_date"), str(form, "location"), str(form, "source_name"), str(form, "source_url")]
    );
    for (const r of rows) {
      const s = r.school ? await schoolId(r.school, cls) : null;
      const w = await wrestlerId(r.wrestler, s);
      await query(
        `insert into results (event_id, weight, place, wrestler_id, school_id, record, opponent_name, opponent_school, opponent_record, result_type, score) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [ev!.id, Number(r.weight), r.place ? Number(r.place) : null, w, s, r.record || null, r.opponent || null, r.opponent_school || null, r.opponent_record || null, r.result || null, r.score || null]
      );
    }
    for (const t of teams) {
      await query(`insert into team_scores (event_id, school_id, place, points) values ($1,$2,$3,$4)`, [ev!.id, await schoolId(t.school, cls), t.place ? Number(t.place) : null, t.points ? Number(t.points) : null]);
    }
  } catch (e: any) {
    unstable_rethrow(e);
    done("results", e.message, false);
  }
  refresh();
  done("results", `Saved ${name}: ${rows.length} results, ${teams.length} team scores.`);
}
