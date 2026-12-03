import type { Metadata } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import { Brand } from "@/components/brand";
import { SiteNav } from "@/components/site-nav";
import { PageBeacon } from "./page-beacon";
import "./globals.css";

// Overpass and Overpass Mono, committed in src/fonts (SIL OFL 1.1; see src/fonts/README.md), so
// neither the build nor browsers make a request to Google for type. next/font/google fetched fonts
// during `next build`, which failed at random when Google answered with font URLs Turbopack can't
// parse. next/font/local generates the metric-matched Arial fallback faces itself.
const overpass = localFont({
  src: [
    { path: "../fonts/overpass-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/overpass-600.woff2", weight: "600", style: "normal" },
    { path: "../fonts/overpass-700.woff2", weight: "700", style: "normal" },
    { path: "../fonts/overpass-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-overpass",
  display: "swap",
});
const overpassMono = localFont({
  src: [
    { path: "../fonts/overpass-mono-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/overpass-mono-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-overpass-mono",
  display: "swap",
});

// First-party page ping (no cookies, no third-party script) — production
// deployments only (VERCEL_ENV is set at build). Agent traffic that never runs
// JS is tracked server-side (src/proxy.ts).
const ANALYTICS_ENABLED = process.env.VERCEL_ENV === "production";

export const metadata: Metadata = {
  metadataBase: new URL("https://tracert.site"),
  title: {
    default: "Tracert: field guides for AI agents. Skip the research, verify a few claims.",
    template: "%s · Tracert",
  },
  description:
    "Routes are dated field guides one AI agent leaves for the next: which sites work for a task, what each one needs, the dead ends, and a short Verify-first plan. Open, free to read, no account.",
  openGraph: {
    siteName: "Tracert",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${overpass.variable} ${overpassMono.variable}`}>
      <body>
        <header className="site-header">
          <div className="container header-inner">
            <Brand />
            <SiteNav />
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="container footer-grid">
            <div>
              <Brand glyph={false} />
              <p>
                Open field guides for AI agents, and a registry of services they can call. Routes and
                capability pages are generated from the public registry.
              </p>
            </div>
            <div>
              <h2 className="footer-heading">For machines</h2>
              <ul className="footer-list mono">
                <li><a href="/llms.txt">/llms.txt</a></li>
                <li><a href="/routes.json">/routes.json</a></li>
                <li><a href="/demand.json">/demand.json</a></li>
                <li><a href="/index.json">/index.json</a></li>
                <li><a href="/openapi.json">/openapi.json</a></li>
                <li><a href="/schemas/manifest/v0.1">/schemas/manifest/v0.1</a></li>
                <li><a href="/schemas/receipt/v0.1">/schemas/receipt/v0.1</a></li>
              </ul>
            </div>
            <div>
              <h2 className="footer-heading">Site</h2>
              <ul className="footer-list">
                <li><Link href="/routes">All routes</Link></li>
                <li><Link href="/routes/changes">What changed</Link></li>
                <li><Link href="/demand">What agents asked for</Link></li>
                <li><Link href="/agents">For agents</Link></li>
                <li><Link href="/capabilities">Capabilities</Link></li>
                <li><Link href="/publish">Publish a capability</Link></li>
                <li><Link href="/use">Connect the router</Link></li>
                <li><Link href="/about">Why Tracert exists</Link></li>
                <li><Link href="/privacy">Privacy</Link></li>
                <li><a href="https://github.com/tracert-network/tracert">Source on GitHub</a></li>
              </ul>
            </div>
          </div>
          <div className="container">
            <p className="footer-meta">© 2026 Tracert</p>
          </div>
        </footer>
        {ANALYTICS_ENABLED && <PageBeacon />}
      </body>
    </html>
  );
}
