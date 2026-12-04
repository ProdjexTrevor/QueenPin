import { readFileSync, readdirSync } from "node:fs";

// Local testing only: an in-process Postgres with the schema, starter data and optional samples.
let ready: Promise<any> | null = null;
export function getLocal(url: string) {
  ready ??= (async () => {
    const { PGlite } = await import("@electric-sql/pglite");
    const db = new PGlite();
    for (const f of readdirSync("db/migrations").filter((f) => f.endsWith(".sql")).sort()) await db.exec(readFileSync(`db/migrations/${f}`, "utf8"));
    await db.exec(readFileSync("db/seed.sql", "utf8"));
    if (url === "pglite:sample") await db.exec(readFileSync("db/sample-local.sql", "utf8"));
    return db;
  })();
  return ready;
}
