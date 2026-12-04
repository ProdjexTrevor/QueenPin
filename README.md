# QueenPin: Missouri girls' wrestling

News, rankings, results and school pages for Missouri high school girls' wrestling.
Next.js on Vercel, with a Neon Postgres database.

## What's on the site

| Page | What it shows | Where the data comes from |
|---|---|---|
| Home | Weight-class dial, countdown to state, latest news, every state team title, 2026 champions | Everything below |
| News | Original stories plus outside headlines, in Girls, Missouri and Around wrestling tabs | Stories written in the editor; headlines pulled from RSS feeds once a day, each feed tagged to a tab |
| Tournaments | This week and coming up, with a button to each event's live brackets | Entered in the editor (one at a time or by CSV) with a Trackwrestling or FloArena link |
| Resources | Nine categories: getting started, nutrition, making weight, workouts, technique, equipment, health, mental game, college | Articles with a category, trusted links per category, and feeds tagged to a category |
| Champions | Reigning state champions, filterable by weight (the home page mat links here) | MSHSAA |
| Rankings (hidden) | Turned off with `SITE.features.rankings` in `lib/site.ts`. Set it to `true` to bring back the page, nav link and editor tab. | CSV pasted into the editor |
| Results | State championships and tournaments with finals and team scores | MSHSAA history (preloaded 2019–2026) and CSV imports |
| High school | Every program, its titles, finalists and wrestlers | Built automatically from results and rankings |
| Wrestler pages | State results and ranking history | Same |
| Guide | Weight classes, the season, getting started, college | Written content |
| Shop | Gear picks with affiliate links | Entered in the editor |
| /admin | Editor: stories, tournaments, results, resource links, news sources, shop, schools | Password sign-in (`ADMIN_PASSWORD`) |

## Data sources

- **MSHSAA:** official state results. Preloaded: team top four for 2019–2026 and all 2026 finals (56 wrestlers, 54 schools).
- **RSS feeds (automatic):** MissouriWrestling.com (women's section, plus the main feed filtered to girls/women stories) and USA Wrestling (filtered). Add more under Editor > News sources. Only the headline and a short teaser are stored; readers click through to the publisher.
- **Trackwrestling / FloWrestling:** no public data feed, and their terms forbid scraping, so the site links to them. Results exported from them can be pasted into the CSV importer.
- **Affiliate programs:** apply to ASICS, RUDIS, DICK'S or Amazon Associates, then paste your affiliate links into Shop.

## Environment variables (Vercel)

| Name | What it's for |
|---|---|
| `DATABASE_URL` | Neon connection string. Added automatically when you connect the Neon database to the project in Vercel (Storage tab). |
| `ADMIN_PASSWORD` | The editor password for /admin. |
| `AUTH_SECRET` | Random string that signs the editor's sign-in cookie. |
| `CRON_SECRET` | Random string. Vercel sends it when it runs the daily news check (`vercel.json`). |

## How the database is set up

`npm run build` runs `scripts/migrate.mjs` first. It applies any new file in `db/migrations` (tracked in a `_migrations` table) and loads `db/seed.sql` the first time, when there are no schools yet. Without `DATABASE_URL` the site runs on `data/seed.json`, so previews work with no database.

To change the starter data, edit `scripts/gen-seed.mjs` and run `npm run seed:sql`. To change the schema, add a new numbered file to `db/migrations`; never edit one that has already run.

Local testing without Neon: `DATABASE_URL=pglite:sample npx next dev` runs an in-memory Postgres with the starter data and a few sample rankings and headlines.

## CSV formats

Rankings:
```
season,class,weight,rank,wrestler,school,record,note
```
Results:
```
weight,place,wrestler,school,record,opponent,opponent_school,opponent_record,result,score
```
Team scores:
```
place,school,points
```
Tournaments:
```
name,start_date,end_date,host,location,bracket_url,class
```
Tab-separated text pasted straight from a spreadsheet works too.

## Content rules

The content plan (shared separately) sets the editorial standards. Two are built into the site:
- Nutrition and Making weight articles end with a safety note and the National Alliance for Eating Disorders helpline (`SAFETY_NOTE` in `lib/resources.ts`).
- Those articles should be reviewed by an athletic trainer or registered dietitian before publishing. The starter weight management article is seeded as a draft for that reason.
