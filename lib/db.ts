import "server-only";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
export const dbConnected = Boolean(url);

type Rows = Record<string, any>[];
let run: ((text: string, params?: unknown[]) => Promise<Rows>) | null = null;

if (url?.startsWith("pglite:")) {
  // Local testing only: an in-process Postgres loaded from a dump file.
  const { getLocal } = await import("./db-local");
  run = async (text, params) => (await (await getLocal(url)).query(text, params as any[])).rows as Rows;
} else if (url) {
  const sql = neon(url);
  run = (text, params) => sql.query(text, params ?? []) as Promise<Rows>;
}

export async function query<T = any>(text: string, params?: unknown[]): Promise<T[]> {
  if (!run) throw new Error("DATABASE_URL is not set");
  return (await run(text, params)) as T[];
}

export async function one<T = any>(text: string, params?: unknown[]): Promise<T | null> {
  return (await query<T>(text, params))[0] ?? null;
}
