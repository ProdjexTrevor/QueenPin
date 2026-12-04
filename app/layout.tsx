import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: SITE.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <footer className="foot">
          <div className="wrap">
            <div>
              <strong style={{ color: "#fff" }}>{SITE.name}</strong>
              <br />{SITE.description}
            </div>
            <div>
              Official results: <a href="https://www.mshsaa.org/Activities/Info/Wrestling.aspx">MSHSAA</a>
              <br />Brackets and live scoring: <a href="https://www.trackwrestling.com/">Trackwrestling</a>, <a href="https://www.flowrestling.org/">FloWrestling</a>
              <br /><Link href="/admin">Editor sign-in</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
