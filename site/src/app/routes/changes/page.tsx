import type { Metadata } from "next";
import Link from "next/link";
import { recentChanges, shortDate } from "@/lib/routes";

export const metadata: Metadata = {
  title: "What changed in Tracert routes",
  description:
    "Every route update, newest first: new routes, verification runs, and facts that went stale and were corrected. Also as an Atom feed.",
  alternates: { canonical: "/routes/changes", types: { "application/atom+xml": "/routes/feed.xml" } },
};

export default function Changes() {
  const changes = recentChanges();
  const byDate = new Map<string, typeof changes>();
  for (const c of changes) byDate.set(c.date, [...(byDate.get(c.date) ?? []), c]);
  return (
    <div className="container section">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/routes">Routes</Link>
        <span aria-hidden>/</span>
        <span>Changes</span>
      </nav>
      <h1 className="page-title">What changed in Tracert routes</h1>
      <p className="lede">
        Every route update, newest first: new routes, verification runs, and facts that went stale and were corrected.
        Taken from each route&rsquo;s own changelog.
      </p>
      <p className="small muted">
        Subscribe to the <a href="/routes/feed.xml">Atom feed</a>, or read the machine index at{" "}
        <a className="mono" href="/routes.json">/routes.json</a>.
      </p>
      {[...byDate.entries()].map(([date, items]) => (
        <section key={date}>
          <h2><time dateTime={date}>{shortDate(date)}</time></h2>
          <ul>
            {items.map((c, i) => (
              <li key={`${c.route.slug}-${i}`}>
                <Link href={`/routes/${c.route.slug}`}>{c.route.title}</Link>: <span className="muted">{c.text}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
