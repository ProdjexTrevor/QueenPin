// Single source of truth for starter data.
// Writes data/seed.json (used when the database isn't connected yet)
// and db/seed.sql (loaded into Neon by scripts/migrate.mjs).
// Sources: MSHSAA state championship history and 2026 state results.
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";

const slug = (s) =>
  s.toLowerCase().replace(/['’.]/g, "").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const MSHSAA_HISTORY = "https://www.mshsaa.org/Activities/StateChampionships.aspx?alg=79";
const MSHSAA_2026 = "https://www.mshsaa.org/Activities/PostseasonResult.aspx?alg=79";
const MSHSAA_CENTRAL = "https://www.mshsaa.org/Content/Wrestling/InformationCentral.aspx";

const weights = [100, 105, 110, 115, 120, 125, 130, 135, 140, 145, 155, 170, 190, 235];

// [weight, champ, champSchool, champRecord, runner, runnerSchool, runnerRecord, type, score]
const finals = {
  1: [
    [100, "Lexi Wolk", "Ste. Genevieve", "46-2", "Macie Kempker", "Blair Oaks", "47-4", "Major decision", "15-3"],
    [105, "Zolah Williams", "Kearney", "43-2", "Addison Cupp", "Festus", "37-5", "Major decision", "9-0"],
    [110, "Jayden Keller", "Brookfield", "59-0", "Myla Woolridge", "Kearney", "29-8", "Major decision", "10-1"],
    [115, "Lillian McCleary", "Lone Jack", "50-1", "Carlynn Mynatt", "Marshfield", "43-7", "Fall", "3:58"],
    [120, "Jena Gumahin", "Ft. Zumwalt South", "50-1", "Hadlye Sackrey", "Brookfield", "49-6", "Fall", "1:31"],
    [125, "MacKinzie Brewer", "Fulton", "35-1", "Alana Henry", "Principia", "44-7", "Fall", "1:17"],
    [130, "Emily Bischoff", "Odessa", "36-2", "Isabella Montez", "Carl Junction", "40-7", "Fall", "0:17"],
    [135, "Rylie Ingrassia", "Harrisonville", "39-2", "Dani Gullet", "Festus", "39-6", "Decision", "7-0"],
    [140, "Keely Fallert", "Ste. Genevieve", "47-1", "Allexa Storts", "Polo", "49-1", "Fall", "2:49"],
    [145, "Zafaran Satterfield", "Southern Boone", "40-6", "Breanne Gibbs", "Moberly", "49-1", "Fall", "2:26"],
    [155, "Lorelei Weaver", "Lafayette County", "44-2", "Addie Davis", "Adrian", "35-6", "Major decision", "14-6"],
    [170, "Lexington Johnson", "St. Charles West", "58-2", "Anna Fischer", "Ste. Genevieve", "40-3", "Major decision", "12-2"],
    [190, "Carli Vargas", "Kearney", "37-2", "Brooklyenn Rader-Johnson", "Kirksville", "40-6", "Fall", "4:16"],
    [235, "Miah Parker", "Gallatin", "38-2", "Kamauri Fowler", "Rockwood Summit", "41-1", "Decision", "4-3"],
  ],
  2: [
    [100, "Lilly Breeden", "Liberty", "47-1", "Addison Holtgrewe", "Francis Howell Central", "33-12", "Fall", "2:35"],
    [105, "Sandy Breeden", "Liberty", "23-2", "Addilyn Amos", "Troy Buchanan", "41-8", "Decision", "16-9"],
    [110, "Kayleigh Milam", "Jackson", "46-3", "Killian Evans", "Blue Springs South", "41-5", "Major decision", "11-3"],
    [115, "Mabel Rogers", "Republic", "42-0", "Alyssa Salemie", "Branson", "32-4", "Tech fall", "16-0 (3:31)"],
    [120, "Sydney Stifter", "Belton", "62-1", "Millie Waterman", "Republic", "44-6", "Fall", "0:45"],
    [125, "Temperance Lowe", "North Kansas City", "48-3", "Amelia Robison", "Northwest (Cedar Hill)", "42-11", "Fall", "4:57"],
    [130, "Scout Puryear", "Willard", "46-4", "Addison Harkins", "Nixa", "43-4", "Decision", "7-1"],
    [135, "Jauzlyean Gray", "Fort Osage", "49-2", "Addison Brown", "Waynesville", "45-6", "Tech fall", "22-4 (6:00)"],
    [140, "Kaylee James", "Carthage", "51-1", "Ja'Ziya Miles", "Staley", "49-9", "Major decision", "16-3"],
    [145, "Mira Richardson", "Eureka", "48-2", "Kamryn Bourbon", "Nixa", "46-4", "Fall", "1:10"],
    [155, "Natalie Edmisson", "Nixa", "42-7", "Halen Phillips", "Francis Howell Central", "43-11", "Fall", "3:07"],
    [170, "Emily Brixey", "Willard", "41-3", "Chandni Banks", "Timberland", "15-2", "Decision", "7-0"],
    [190, "Kendall Angelo", "Oak Park", "50-1", "Alayna Leslie", "Staley", "45-9", "Major decision", "15-5"],
    [235, "Alexis Stinson", "Liberty", "47-0", "Sophiea Quinn", "Lebanon", "40-3", "Fall", "1:13"],
  ],
};

// Team standings from MSHSAA championship history. [year, class|null, site, [[place, school, points], ...]]
const teamHistory = [
  [2026, 1, "Mizzou Arena", [[1, "Kearney", 130.5], [2, "Ste. Genevieve", 111], [3, "Odessa", 66], [4, "St. Charles West", 64]]],
  [2026, 2, "Mizzou Arena", [[1, "Nixa", 122.5], [2, "Willard", 114], [3, "Troy Buchanan", 96], [4, "Liberty", 95]]],
  [2025, 1, "Mizzou Arena", [[1, "Kearney", 102], [2, "Brookfield", 94], [3, "Mid-Buchanan", 74], [4, "St. Charles West", 68]]],
  [2025, 2, "Mizzou Arena", [[1, "Nixa", 139.5], [2, "Francis Howell Central", 88], [2, "Liberty", 88], [3, "Troy Buchanan", 87]]],
  [2024, 1, "Mizzou Arena", [[1, "Kearney", 80], [2, "Brookfield", 79], [3, "Odessa", 71], [4, "Oak Grove", 65.5]]],
  [2024, 2, "Mizzou Arena", [[1, "Francis Howell Central", 125.5], [2, "Nixa", 125], [3, "Lebanon", 124.5], [4, "Liberty", 95]]],
  [2023, 1, "Mizzou Arena", [[1, "Kearney", 75.5], [2, "Brookfield", 75], [3, "Cassville", 62], [4, "Cameron", 57]]],
  [2023, 2, "Mizzou Arena", [[1, "Lebanon", 134.5], [2, "Marquette", 105], [3, "Liberty", 97], [4, "Nixa", 89]]],
  [2022, null, "Mizzou Arena", [[1, "Lebanon", 133], [2, "Nixa", 91], [3, "Lafayette (Wildwood)", 60.5], [4, "Park Hill", 60]]],
  [2021, null, "Cable Dahmer Arena", [[1, "Lebanon", 101], [2, "Lafayette (Wildwood)", 81.5], [3, "Washington", 61], [4, "Harrisonville", 59]]],
  [2020, null, "Mizzou Arena", [[1, "Harrisonville", 76], [2, "Lafayette (Wildwood)", 73.5], [3, "Holt", 69.5], [4, "St. Charles", 60], [4, "Cameron", 60], [4, "Plattsburg", 60]]],
  [2019, null, "Mizzou Arena", [[1, "Lebanon", 87], [2, "Lafayette (Wildwood)", 81], [3, "Ste. Genevieve", 56.5], [4, "McCluer North", 49]]],
];

// ---------- schools ----------
const schools = new Map();
function school(name, cls = null, season = null) {
  const s = slug(name);
  if (!schools.has(s)) schools.set(s, { slug: s, name, class: null, class_season: null, city: null, district: null, website: null });
  const row = schools.get(s);
  if (cls && (!row.class_season || season > row.class_season)) { row.class = cls; row.class_season = season; }
  return s;
}
for (const [cls, rows] of Object.entries(finals))
  for (const r of rows) { school(r[2], +cls, "2025-26"); school(r[5], +cls, "2025-26"); }
for (const [year, cls, , places] of teamHistory)
  for (const [, name] of places) school(name, cls, cls ? `${year - 1}-${String(year).slice(2)}` : null);

// Current class and district for every school sponsoring girls' wrestling (MSHSAA 2026-27).
const assignments = JSON.parse(readFileSync("data/mshsaa-2026-27.json", "utf8"));
for (const a of assignments.schools) {
  const row = schools.get(school(a.name));
  row.class = a.class;
  row.district = a.district;
  row.class_season = assignments.season;
}

// ---------- wrestlers ----------
const wrestlers = new Map();
function wrestler(name, schoolSlug) {
  const s = slug(name);
  if (!wrestlers.has(s)) wrestlers.set(s, { slug: s, name, school_slug: schoolSlug, grad_year: null });
  return s;
}

// ---------- events ----------
const events = [];
const results = [];
const team_scores = [];
for (const [year, cls, site, places] of teamHistory) {
  const ev = {
    slug: `${year}-mshsaa-girls-state${cls ? `-class-${cls}` : ""}`,
    name: `${year} MSHSAA Girls State Championships${cls ? `, Class ${cls}` : ""}`,
    season: `${year - 1}-${String(year).slice(2)}`,
    level: "state",
    class: cls,
    start_date: year === 2026 ? (cls === 1 ? "2026-02-25" : "2026-02-27") : null,
    end_date: year === 2026 ? (cls === 1 ? "2026-02-26" : "2026-02-28") : null,
    location: site === "Cable Dahmer Arena" ? "Cable Dahmer Arena, Independence" : `${site}, Columbia`,
    source_name: "MSHSAA",
    source_url: year === 2026 ? MSHSAA_2026 : MSHSAA_HISTORY,
    status: "final",
  };
  events.push(ev);
  for (const [place, name, points] of places) team_scores.push({ event_slug: ev.slug, school_slug: school(name), place, points });
  if (year === 2026) {
    for (const r of finals[cls]) {
      const [w, c, cs, cr, ru, rs, rr, type, score] = r;
      const cSchool = school(cs), rSchool = school(rs);
      const cw = wrestler(c, cSchool), rw = wrestler(ru, rSchool);
      results.push({ event_slug: ev.slug, weight: w, place: 1, wrestler_slug: cw, school_slug: cSchool, record: cr, opponent_name: ru, opponent_school: rs, opponent_record: rr, result_type: type, score });
      results.push({ event_slug: ev.slug, weight: w, place: 2, wrestler_slug: rw, school_slug: rSchool, record: rr, opponent_name: c, opponent_school: cs, opponent_record: cr, result_type: type, score });
    }
  }
}
events.push({
  slug: "2027-mshsaa-girls-state",
  name: "2027 MSHSAA Girls State Championships",
  season: "2026-27",
  level: "state",
  class: null,
  start_date: "2027-02-18",
  end_date: "2027-02-20",
  location: "Hearnes Center, Columbia",
  source_name: "MSHSAA",
  source_url: MSHSAA_CENTRAL,
  status: "upcoming",
});

// ---------- feeds, products, articles ----------
const feed_sources = [
  { name: "MissouriWrestling.com Women's", url: "https://www.missouriwrestling.com/category/womens/feed/", site_url: "https://www.missouriwrestling.com/category/womens/", keywords: [], tab: "girls", active: true },
  { name: "MissouriWrestling.com", url: "https://www.missouriwrestling.com/feed/", site_url: "https://www.missouriwrestling.com/", keywords: [], tab: "missouri", active: true },
  { name: "USA Wrestling", url: "https://www.themat.com/rss.xml", site_url: "https://www.themat.com/", keywords: [], tab: "wrestling", active: true },
];

// Trusted outside links for Resources pages. Checked Dec 4, 2026.
const resource_links = [
  { category: "making-weight", title: "MSHSAA Wrestling Weight Management Program manual", url: "https://www.mshsaa.org/resources/activities/wrestling/weight%20management%20program%20manual.pdf", source: "MSHSAA", blurb: "Missouri's rules: how minimum weight is set and how fast weight can come down.", sort: 1 },
  { category: "making-weight", title: "Girls Wrestling Weigh-in Guide", url: "https://www.mshsaa.org/resources/Activities/Wrestling/MSHSAA%20Girls%20Wrestling%20Weigh-in%20Guide.pdf", source: "MSHSAA", blurb: "How weigh-ins and skin checks work for girls in Missouri.", sort: 2 },
  { category: "making-weight", title: "Rules in place to guard against weight cutting", url: "https://nfhs.org/stories/rules-in-place-to-guard-against-weight-cutting-in-wrestling", source: "NFHS", blurb: "The national high school rule and who should monitor weight.", sort: 3 },
  { category: "making-weight", title: "Cutting weight: a major problem in wrestling", url: "https://www.healthychildren.org/English/healthy-living/sports/Pages/Cutting-Weight-A-Major-Problem-in-Wrestling.aspx", source: "American Academy of Pediatrics", blurb: "A doctor's explanation of why dehydrating to make weight is dangerous.", sort: 4 },
  { category: "nutrition", title: "Taking It to the Mat: the wrestler's guide to optimal performance", url: "https://www.iahsaa.org/wp-content/uploads/2019/09/TakingItToTheMatWrestlingNutrition.pdf", source: "UMass Center for Nutrition in Sport, adapted for high school", blurb: "A full guide to fueling, hydration and healthy weight for wrestlers.", sort: 1 },
  { category: "college", title: "NCAA women's wrestling", url: "https://www.ncaa.org/sports/womens-wrestling", source: "NCAA", blurb: "Championship information, manuals and rules for the newest NCAA sport.", sort: 1 },
  { category: "college", title: "Top 25 women's college wrestlers to watch", url: "https://www.ncaa.com/news/wrestling-women/article/2026-10-29/top-25-womens-wrestlers-watch-season", source: "NCAA.com", blurb: "Who leads women's college wrestling in 2026-27.", sort: 2 },
];

const products = [
  { name: "MATBLAZER women's wrestling shoe", brand: "ASICS", category: "Shoes", retailer: "ASICS", url: "https://www.asics.com/us/en-us/womens-wrestling-shoes/c/aa20207000/", blurb: "Built on a women's last with a narrower heel. Comes in youth girls' sizes too.", featured: true, sort: 1, image_url: null, price_text: null },
  { name: "Hildebrandt wrestling shoe", brand: "RUDIS", category: "Shoes", retailer: "RUDIS", url: "https://www.rudis.com/collections/female-wrestling-shoes", blurb: "Designed with Olympic medalist Sarah Hildebrandt for the female foot. Youth and women's sizes.", featured: true, sort: 2, image_url: null, price_text: null },
  { name: "Kids' Hildebrandt wrestling shoe", brand: "RUDIS", category: "Shoes", retailer: "DICK'S Sporting Goods", url: "https://www.dickssportinggoods.com/p/rudis-kids-hildebrandt-wrestling-shoes-25rudywresyhldbrndfmi/25rudywresyhldbrndfmi", blurb: "The youth version, for middle schoolers and club wrestlers.", featured: false, sort: 3, image_url: null, price_text: null },
  { name: "Women's MATBLAZER", brand: "ASICS", category: "Shoes", retailer: "DICK'S Sporting Goods", url: "https://www.dickssportinggoods.com/p/asics-womens-matblazer-wrestling-shoes-25asiwwreswmtblzrxadc/25asiwwreswmtblzrxadc", blurb: "The same shoe, available from a store you can try it on at.", featured: false, sort: 4, image_url: null, price_text: null },
];

const articles = [
  {
    slug: "kearney-four-straight-nixa-repeats-2026-state",
    title: "Kearney makes it four straight; Nixa repeats in Class 2",
    dek: "The 2026 state finals at Mizzou Arena, by the numbers.",
    author: "QueenPin staff",
    category: null,
    published_at: "2026-03-02T12:00:00Z",
    status: "published",
    cover_url: null,
    body: `Kearney won its fourth consecutive Class 1 team title at Mizzou Arena, scoring 130.5 points to finish ahead of Ste. Genevieve (111), Odessa (66) and St. Charles West (64). Two Bulldogs won individual titles: Zolah Williams at 105 and Carli Vargas at 190.

In Class 2, Nixa defended its 2025 title with 122.5 points. Willard was second with 114, then Troy Buchanan (96) and Liberty (95). Natalie Edmisson won the 155-pound title for Nixa.

## Unbeaten champions

Three girls finished their seasons without a loss:

- **Jayden Keller**, Brookfield, Class 1 at 110 (59-0)
- **Mabel Rogers**, Republic, Class 2 at 115 (42-0)
- **Alexis Stinson**, Liberty, Class 2 at 235 (47-0)

## Family titles

Liberty's Breeden sisters both won: Lilly at 100 and Sandy at 105. Liberty finished with three Class 2 champions, the most of any school.

See every finals match on the [Class 1](/results/2026-mshsaa-girls-state-class-1) and [Class 2](/results/2026-mshsaa-girls-state-class-2) results pages. Official results are posted by [MSHSAA](${MSHSAA_2026}).`,
  },
  {
    slug: "girls-state-moves-to-hearnes-2027",
    title: "Girls state gets its own weekend at Hearnes Center in 2027",
    dek: "Starting this season, the girls tournament runs a week before the boys.",
    author: "QueenPin staff",
    category: null,
    published_at: "2026-12-04T12:00:00Z",
    status: "published",
    cover_url: null,
    body: `For the first time since MSHSAA sanctioned girls wrestling in 2018-19, the girls state championships will be held separately from the boys.

The 2027 girls tournament is set for **February 18–20 at the Hearnes Center** in Columbia. The boys wrestle the following weekend, February 25–27, at Mizzou Arena. The MSHSAA Board of Directors approved the change at its June 2025 meeting.

The tournament also grows this season. Girls wrestling ran in two classes from 2023 through 2025-26; for 2026-27, MSHSAA has split the 240 sponsoring teams into three classes by enrollment, with four districts in each. See every school's class and district on the [high school page](/high-school).

Future girls dates already on the calendar:

- 2028: February 17–19, Hearnes Center
- 2029: February 15–17, Hearnes Center

Event details will be posted on MSHSAA's [Wrestling Information Central](${MSHSAA_CENTRAL}) page as the date gets closer.`,
  },
  {
    slug: "tournament-day-bag-checklist",
    title: "What to pack for a tournament",
    dek: "A checklist for the bag, so nothing gets left on the kitchen counter at 5 a.m.",
    author: "QueenPin staff",
    category: "equipment",
    published_at: "2026-12-04T13:00:00Z",
    status: "published",
    cover_url: null,
    body: `Tournament days start early and run long. Pack the night before, and keep this list taped inside the bag.

## To wrestle

- Wrestling shoes, carried in the bag and only worn on the mat
- Headgear
- Singlet, or whatever your team competes in
- A legal hair cover, if your hair needs one under the rules (ask your coach)
- A mouthguard, which you need if you wear braces

## Between matches

- A full water bottle, plus a second one
- Simple food you already know sits well: fruit, a sandwich, crackers, granola bars
- Warm-ups or a hoodie, because gyms get cold between rounds
- Slides or sandals to wear off the mat
- A towel

## After

- A full change of clean clothes, so sweaty gear goes straight into a separate bag
- Shower as soon as you can after you wrestle; it's one of the best ways to avoid skin infections

## For the long day

- A phone charger
- Homework or something to read
- Cash for admission and the concession stand

Parents: most tournaments post brackets and live scoring on Trackwrestling, so you can follow mat assignments from the bleachers.`,
  },
  {
    slug: "how-missouri-weight-management-works",
    title: "How Missouri's weight management program works",
    dek: "What the minimum weight is, who sets it, and why it exists.",
    author: "QueenPin staff",
    category: "making-weight",
    published_at: "2026-12-04T13:30:00Z",
    status: "draft",
    cover_url: null,
    body: `<!-- DRAFT: needs review by a certified athletic trainer or registered dietitian before publishing. Check every detail against the current MSHSAA manual. -->

Every Missouri high school wrestler takes part in the MSHSAA Wrestling Weight Management Program. It sets the lowest weight class each wrestler may compete at, and it limits how fast weight can come down during the season.

## Your minimum weight

Before the season, a certified assessor measures your weight and body composition. Coaches are not allowed to be assessors. For girls, the program uses 12% body fat as the lowest point allowed, and that sets your minimum weight class.

## How fast weight can change

The program caps loss at an average of 1.5% of body weight a week. Trackwrestling's Optimal Performance Calculator builds each wrestler's plan, including the earliest date she may wrestle at her minimum weight.

## Why it exists

MSHSAA says the program is meant to move the focus from cutting weight to strength, conditioning and skill. A minimum weight is the lowest class you're allowed to wrestle, not a target.

Read the full rules in the [MSHSAA Weight Management Program manual](https://www.mshsaa.org/resources/activities/wrestling/weight%20management%20program%20manual.pdf).`,
  },
];

const data = {
  weights,
  schools: [...schools.values()],
  wrestlers: [...wrestlers.values()],
  events,
  results,
  team_scores,
  rankings: [],
  feed_sources,
  feed_items: [],
  products,
  articles,
  resource_links,
};

mkdirSync("data", { recursive: true });
writeFileSync("data/seed.json", JSON.stringify(data, null, 2));

// ---------- SQL ----------
const q = (v) => (v === null || v === undefined ? "null" : typeof v === "number" ? String(v) : Array.isArray(v) ? `array[${v.map(q).join(",")}]::text[]` : typeof v === "boolean" ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
let sql = "-- Generated by scripts/gen-seed.mjs. Do not edit by hand.\n\n";
sql += `insert into weight_classes (weight) values ${weights.map((w) => `(${w})`).join(",")} on conflict do nothing;\n\n`;
sql += `insert into schools (slug, name, class, class_season, district) values\n${data.schools.map((s) => `(${q(s.slug)},${q(s.name)},${q(s.class)},${q(s.class_season)},${q(s.district)})`).join(",\n")}\non conflict (slug) do nothing;\n\n`;
sql += `insert into wrestlers (slug, name, school_id) values\n${data.wrestlers.map((w) => `(${q(w.slug)},${q(w.name)},(select id from schools where slug=${q(w.school_slug)}))`).join(",\n")}\non conflict (slug) do nothing;\n\n`;
sql += `insert into events (slug, name, season, level, class, start_date, end_date, location, source_name, source_url, status) values\n${events.map((e) => `(${q(e.slug)},${q(e.name)},${q(e.season)},${q(e.level)},${q(e.class)},${q(e.start_date)},${q(e.end_date)},${q(e.location)},${q(e.source_name)},${q(e.source_url)},${q(e.status)})`).join(",\n")}\non conflict (slug) do nothing;\n\n`;
sql += `insert into team_scores (event_id, school_id, place, points) values\n${team_scores.map((t) => `((select id from events where slug=${q(t.event_slug)}),(select id from schools where slug=${q(t.school_slug)}),${t.place},${t.points})`).join(",\n")};\n\n`;
sql += `insert into results (event_id, weight, place, wrestler_id, school_id, record, opponent_name, opponent_school, opponent_record, result_type, score) values\n${results.map((r) => `((select id from events where slug=${q(r.event_slug)}),${r.weight},${r.place},(select id from wrestlers where slug=${q(r.wrestler_slug)}),(select id from schools where slug=${q(r.school_slug)}),${q(r.record)},${q(r.opponent_name)},${q(r.opponent_school)},${q(r.opponent_record)},${q(r.result_type)},${q(r.score)})`).join(",\n")};\n\n`;
sql += `insert into feed_sources (name, url, site_url, keywords, tab, active) values\n${feed_sources.map((f) => `(${q(f.name)},${q(f.url)},${q(f.site_url)},${f.keywords.length ? q(f.keywords) : "'{}'::text[]"},${q(f.tab)},${f.active})`).join(",\n")}\non conflict (url) do nothing;\n\n`;
sql += `insert into resource_links (category, title, url, source, blurb, sort, checked_on) values\n${resource_links.map((l) => `(${q(l.category)},${q(l.title)},${q(l.url)},${q(l.source)},${q(l.blurb)},${l.sort},'2026-12-04')`).join(",\n")};\n\n`;
sql += `insert into products (name, brand, category, retailer, url, blurb, featured, sort) values\n${products.map((p) => `(${q(p.name)},${q(p.brand)},${q(p.category)},${q(p.retailer)},${q(p.url)},${q(p.blurb)},${p.featured},${p.sort})`).join(",\n")};\n\n`;
sql += `insert into articles (slug, title, dek, author, category, published_at, status, body) values\n${articles.map((a) => `(${q(a.slug)},${q(a.title)},${q(a.dek)},${q(a.author)},${q(a.category)},${q(a.published_at)},${q(a.status)},${q(a.body)})`).join(",\n")}\non conflict (slug) do nothing;\n`;
mkdirSync("db", { recursive: true });
writeFileSync("db/seed.sql", sql);
console.log(`schools ${data.schools.length}, wrestlers ${data.wrestlers.length}, events ${events.length}, results ${results.length}, team rows ${team_scores.length}`);
