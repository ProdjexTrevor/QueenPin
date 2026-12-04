// Runs before every build. Applies any new files in db/migrations once,
// then loads db/seed.sql if the database has no schools yet.
// Skips quietly when DATABASE_URL isn't set (the site then uses data/seed.json).
import { readFileSync, readdirSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[migrate] DATABASE_URL not set; skipping.");
  process.exit(0);
}

const client = new pg.Client({ connectionString: url, ssl: url.includes("localhost") ? false : { rejectUnauthorized: false } });
await client.connect();
try {
  await client.query("create table if not exists _migrations (name text primary key, applied_at timestamptz default now())");
  const done = new Set((await client.query("select name from _migrations")).rows.map((r) => r.name));
  for (const file of readdirSync("db/migrations").filter((f) => f.endsWith(".sql")).sort()) {
    if (done.has(file)) continue;
    console.log(`[migrate] applying ${file}`);
    await client.query("begin");
    await client.query(readFileSync(`db/migrations/${file}`, "utf8"));
    await client.query("insert into _migrations (name) values ($1)", [file]);
    await client.query("commit");
  }
  const { rows } = await client.query("select count(*)::int as n from schools");
  if (rows[0].n === 0) {
    console.log("[migrate] loading starter data");
    await client.query("begin");
    await client.query(readFileSync("db/seed.sql", "utf8"));
    await client.query("commit");
  }
  console.log("[migrate] database is up to date");
} catch (e) {
  await client.query("rollback").catch(() => {});
  console.error("[migrate] failed:", e.message);
  process.exit(1);
} finally {
  await client.end();
}
