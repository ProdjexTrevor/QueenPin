"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/site";

const LINKS = [
  ["/news", "News"],
  ["/tournaments", "Tournaments"],
  ...(SITE.features.rankings ? [["/rankings", "Rankings"]] : []),
  ["/champions", "Champions"],
  ["/results", "Results"],
  ["/high-school", "High school"],
  ["/resources", "Resources"],
  ["/shop", "Shop"],
];

export default function Header() {
  const path = usePathname();
  return (
    <header className="top">
      <div className="wrap">
        <Link href="/" className="brand" aria-label={`${SITE.name} home`}>
          <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
            <circle cx="17" cy="17" r="15" fill="none" stroke="#c8102e" strokeWidth="4" />
            <circle cx="17" cy="17" r="7" fill="none" stroke="#fff" strokeWidth="2" />
            <rect x="13" y="16" width="8" height="2" fill="#f2b705" />
          </svg>
          <span>
            {SITE.name}
            <small>{SITE.tagline}</small>
          </span>
        </Link>
        <nav className="nav" aria-label="Main">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path?.startsWith(href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
