// Rename the site here.
export const SITE = {
  name: "QueenPin",
  tagline: "Missouri girls' wrestling",
  description: "News, results and school pages for Missouri high school girls' wrestling.",
  // Turn sections on or off. Rankings stay in the database and editor code; this only hides them.
  features: { rankings: false },
  nextState: { name: "girls' state championships", start: "2027-02-18", end: "2027-02-20", place: "Hearnes Center, Columbia", slug: "2027-mshsaa-girls-state" },
};

export const fmtDate = (d?: string | null, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) =>
  d ? new Date(d.length === 10 ? d + "T12:00:00" : d).toLocaleDateString("en-US", { timeZone: "America/Chicago", ...opts }) : "";

export const fmtRange = (a?: string | null, b?: string | null) => {
  if (!a) return "";
  if (!b || a === b) return fmtDate(a);
  const A = new Date(a + "T12:00:00"), B = new Date(b + "T12:00:00");
  if (A.getMonth() === B.getMonth()) return `${fmtDate(a, { month: "short", day: "numeric" })}–${B.getDate()}, ${B.getFullYear()}`;
  return `${fmtDate(a, { month: "short", day: "numeric" })} – ${fmtDate(b)}`;
};

export const howWon = (type?: string | null, score?: string | null) => {
  if (!type) return score ?? "";
  if (type === "Fall") return `Fall ${score ?? ""}`.trim();
  return `${type} ${score ?? ""}`.trim();
};
