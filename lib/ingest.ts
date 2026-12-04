import "server-only";

import { query } from "@/lib/db";
import { XMLParser } from "fast-xml-parser";

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@", textNodeName: "#text" });

const text = (v: any): string => {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (Array.isArray(v)) return text(v[0]);
  return text(v["#text"] ?? v["@href"] ?? "");
};

const decode = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");

// Headlines and a short teaser only. Readers go to the source for the full story.
const teaser = (html: string, max = 180) => {
  const plain = decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").replace(/The post .* appeared first on .*$/i, "").trim();
  if (plain.length <= max) return plain;
  return plain.slice(0, plain.lastIndexOf(" ", max)) + "…";
};

const firstImage = (item: any): string | null => {
  const media = item["media:content"] ?? item["media:thumbnail"] ?? item.enclosure;
  const m = Array.isArray(media) ? media[0] : media;
  const u = m?.["@url"];
  if (u && (!m["@type"] || String(m["@type"]).startsWith("image"))) return u;
  const html = text(item["content:encoded"]) || text(item.description);
  const found = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return found ? found[1] : null;
};

export type ParsedItem = { link: string; title: string; excerpt: string; image_url: string | null; published_at: string | null };

export function parseFeed(xml: string): ParsedItem[] {
  const doc = parser.parse(xml);
  const rss = doc?.rss?.channel?.item;
  const atom = doc?.feed?.entry;
  const items = [rss ?? atom ?? []].flat();
  return items
    .map((it: any) => {
      const linkField = Array.isArray(it.link) ? it.link.find((l: any) => !l["@rel"] || l["@rel"] === "alternate") ?? it.link[0] : it.link;
      const date = text(it.pubDate) || text(it.published) || text(it.updated) || text(it["dc:date"]);
      const d = date ? new Date(date.replace(/ Z$/, " GMT")) : null;
      return {
        link: text(linkField).trim(),
        title: decode(text(it.title)).trim(),
        excerpt: teaser(text(it.description) || text(it.summary) || text(it["content:encoded"]) || text(it.content)),
        image_url: firstImage(it),
        published_at: d && !isNaN(+d) ? d.toISOString() : null,
      };
    })
    .filter((i) => i.link && i.title);
}

const matches = (item: ParsedItem, keywords: string[]) => {
  if (!keywords?.length) return true;
  const hay = `${item.title} ${item.excerpt}`.toLowerCase();
  return keywords.some((k) => new RegExp(`\\b${k.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(hay));
};

export async function runIngest() {
  if (!process.env.DATABASE_URL) return { ok: false, message: "The database isn't connected.", sources: [] as any[] };
  const sources = await query<{ id: string; name: string; url: string; keywords: string[] }>(`select id, name, url, keywords from feed_sources where active`);

  const report = await Promise.all(
    sources.map(async (s) => {
      let items: ParsedItem[] = [];
      let err: string | null = null;
      try {
        const res = await fetch(s.url, { headers: { "user-agent": "QueenPinFeedReader/1.0 (+news aggregator; links to source)" }, cache: "no-store", signal: AbortSignal.timeout(15000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        items = parseFeed(await res.text()).filter((i) => matches(i, s.keywords));
      } catch (e: any) {
        err = String(e?.message ?? e).slice(0, 300);
      }
      let added = 0;
      if (items.length) {
        const rows = await query(
          `insert into feed_items (source_id, link, title, excerpt, image_url, published_at)
           select $1, i->>'link', i->>'title', i->>'excerpt', i->>'image_url', (i->>'published_at')::timestamptz
           from jsonb_array_elements($2::jsonb) i
           on conflict (link) do nothing returning 1`,
          [s.id, JSON.stringify(items)]
        );
        added = rows.length;
      }
      await query(`update feed_sources set last_fetched_at = now(), last_error = $2 where id = $1`, [s.id, err]);
      return { name: s.name, found: items.length, added, error: err };
    })
  );
  return { ok: true, message: "Done", sources: report };
}
