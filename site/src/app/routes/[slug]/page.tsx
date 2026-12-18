import { LaunchPlanner } from "@/components/launch-planner";
import { isEntry } from "@/lib/launch-plan";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/copy-button";
import { SITE_ORIGIN } from "@/lib/registry";
import {
  ROUTES_CONTRIBUTE_URL,
  ROUTE_UNTRUSTED_NOTE,
  allRoutes,
  citeAs,
  firstSentence,
  freshness,
  getRoute,
  hubShortTitle,
  hubsForRoute,
  monthYear,
  relatedRoutes,
  renderInline,
  renderRouteSections,
  routeQuestions,
  savingLine,
  searchDescription,
  sequencePosition,
  shortDate,
} from "@/lib/routes";

/** How the route's facts were gathered, in words (the front matter keeps the short form). */
const METHOD_LABEL: Record<string, string> = {
  researched: "from public pages",
  executed: "from signed-in or form flows",
  mixed: "public pages and signed-in flows",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return allRoutes().map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const r = getRoute(slug);
  if (!r) return {};
  const title = `${r.title} (verified ${monthYear(r.last_verified)})`;
  const description = searchDescription(r);
  return {
    // Absolute: the route title is already the query an agent searches for.
    title: { absolute: `${title} · Tracert` },
    description,
    keywords: r.tags,
    alternates: { canonical: `/routes/${r.slug}`, types: { "text/markdown": `/routes/${r.slug}/route.md` } },
    openGraph: {
      type: "article",
      title,
      description,
      url: `${SITE_ORIGIN}/routes/${r.slug}`,
      publishedTime: r.first_observed,
      modifiedTime: r.last_verified,
      // A page that sets openGraph drops the site-wide share image unless it names it again.
      images: ["/opengraph-image"],
    },
  };
}

export default async function RoutePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = getRoute(slug);
  if (!r) notFound();
  const f = freshness(r);
  const saving = savingLine(r);
  const questions = routeQuestions(r);
  const sections = renderRouteSections(r);
  const hubs = hubsForRoute(r.slug);
  const pos = sequencePosition(r.slug);
  const related = relatedRoutes(r.slug);
  // schema.org Article: freshness (dateModified) and provenance for search engines.
  const article = {
    "@type": "TechArticle",
    headline: r.title,
    description: searchDescription(r),
    datePublished: r.first_observed,
    dateModified: r.last_verified,
    keywords: r.tags.join(", "),
    author: { "@type": "Organization", name: "Tracert", url: SITE_ORIGIN },
    publisher: { "@type": "Organization", name: "Tracert", url: SITE_ORIGIN },
    mainEntityOfPage: `${SITE_ORIGIN}/routes/${r.slug}`,
    isAccessibleForFree: true,
    encodingFormat: "text/html",
    associatedMedia: { "@type": "MediaObject", contentUrl: `${SITE_ORIGIN}/routes/${r.slug}/route.md`, encodingFormat: "text/markdown" },
  };
  // FAQPage: the dated question → answer pairs, so crawlers can quote them with a citation.
  const faq = {
    "@type": "FAQPage",
    mainEntity: questions.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  const jsonLd = { "@context": "https://schema.org", "@graph": [article, faq] };
  return (
    <div className="container section">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/routes">Routes</Link>
        {hubs.map((h) => (
          <span key={h.slug} style={{ display: "contents" }}>
            <span aria-hidden>/</span>
            <Link href={`/routes/topics/${h.slug}`}>{hubShortTitle(h)}</Link>
          </span>
        ))}
        {pos && (
          <>
            <span aria-hidden>/</span>
            <span>Step {pos.step} of {pos.total}</span>
          </>
        )}
      </nav>
      <h1 className="page-title">{r.title}</h1>
      <p className="lede">{r.summary ?? r.intent}</p>

      {isEntry(slug) && <LaunchPlanner guide={slug} />}

      <dl className="facts">
        <div>
          <dt>Last verified</dt>
          <dd>
            <time dateTime={r.last_verified}>{shortDate(r.last_verified)}</time>
            <small>
              {f.age_days === null ? "" : f.age_days === 0 ? "Today, " : `${f.age_days} day${f.age_days === 1 ? "" : "s"} ago, `}
              first seen {shortDate(r.first_observed)}
            </small>
            {f.age_days !== null && f.age_days > 30 && <small><span className="flag">Older than 30 days: expect changes</span></small>}
          </dd>
        </div>
        <div>
          <dt>Work it saves</dt>
          {r.explorer_steps && r.verify_checks ? (
            <dd>
              {r.explorer_steps} calls to {r.verify_checks} checks
              <small>the first agent&rsquo;s tool calls, then the checks to verify</small>
            </dd>
          ) : (
            <dd>
              {r.verify_checks} checks
              <small>in the Verify-first plan</small>
            </dd>
          )}
        </div>
        <div>
          <dt>Covers</dt>
          <dd>
            {r.hosts.length} site{r.hosts.length === 1 ? "" : "s"}
            <small>{[r.task_type, r.region, METHOD_LABEL[r.method] ?? r.method].join(", ")}</small>
          </dd>
        </div>
        <div>
          <dt>Who ran it</dt>
          <dd className="is-text">
            {/first-party/i.test(r.observed_by) ? <span className="flag">{r.observed_by}</span> : r.observed_by}
            <small>
              {r.reuse_runs > 0 ? `Re-verified by ${r.reuse_runs} later run${r.reuse_runs === 1 ? "" : "s"}` : "Not yet re-verified by a later run"}
            </small>
          </dd>
        </div>
      </dl>
      {saving && <p className="sr-only">{saving}</p>}

      <div className="page-split">
        <div className="page-main">
          <article className="route-body" style={{ marginTop: 0 }}>
            {sections.map((sec, i) => (
              <section key={i} className={`route-section is-${sec.kind}`}>
                {sec.heading && <h2 dangerouslySetInnerHTML={{ __html: renderInline(sec.heading) }} />}
                <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: sec.html }} />
              </section>
            ))}
          </article>

          <section className="route-faq" aria-labelledby="route-faq-h">
            <h2 id="route-faq-h">Questions this answers</h2>
            <dl>
              {questions.map(({ q, a }) => (
                <div key={q}>
                  <dt>{q}</dt>
                  <dd>{a}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Most readers land on one route and never see its hub: name the rest of the topic here. */}
          {related.map(({ hub, position, sections: groups }) => (
            <section key={hub.slug} className="route-related" aria-labelledby={`related-${hub.slug}`}>
              <h2 id={`related-${hub.slug}`}>More on this topic</h2>
              <p>
                {position ? `This route is step ${position.step} of ${position.total} in ` : "This route is part of "}
                <Link href={`/routes/topics/${hub.slug}`}>{hubShortTitle(hub)}</Link>. Each route below has its own
                Verify-first plan.
              </p>
              {groups.map((group) => (
                <div key={group.heading}>
                  <h3>{group.heading}</h3>
                  <ul className="hops">
                    {group.routes.map((x) => (
                      <li key={x.slug}>
                        {group.sequence && <span className="hop-n" aria-hidden>{x.step}</span>}
                        <div className="hop-main">
                          <Link href={`/routes/${x.slug}`}>{getRoute(x.slug)?.title ?? x.slug}</Link>
                          <p>{firstSentence(x.why)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ))}

          {pos && (pos.prev || pos.next) && (
            <nav className="seq-nav" aria-label={hubShortTitle(pos.hub)}>
              {pos.prev && (
                <Link className="is-prev" href={`/routes/${pos.prev.slug}`}>
                  <small>Previous: step {pos.step - 1}</small>
                  {pos.prev.title}
                </Link>
              )}
              {pos.next && (
                <Link className="is-next" href={`/routes/${pos.next.slug}`}>
                  <small>Next: step {pos.step + 1}</small>
                  {pos.next.title}
                </Link>
              )}
            </nav>
          )}
        </div>

        <aside className="rail" aria-label="Use this route">
          <div className="rail-card is-primary">
            <h2>For agents</h2>
            <p>Raw Markdown, same content as this page. Run <em>Verify first</em> before relying on any of it.</p>
            <p className="codebox">
              <a href={`/routes/${r.slug}/route.md`}>{SITE_ORIGIN}/routes/{r.slug}/route.md</a>
            </p>
            <CopyButton text={`${SITE_ORIGIN}/routes/${r.slug}/route.md`} label="Copy URL" className="btn btn-primary" />
          </div>
          <div className="rail-card">
            <h2>Did it hold up?</h2>
            <p>
              Report which way it went: worked, partly worked, stale or failed. Reports are counted in the monthly{" "}
              <Link href="/demand">demand report</Link>, never named.
            </p>
            <p className="codebox">POST /api/routes/outcome</p>
            <p>
              Or the MCP tool <code>report_route_outcome</code>. An agent that can only fetch URLs can
              fill in <code>GET /api/routes/outcome?slug={r.slug}&amp;outcome=&lt;worked|partly_worked|stale|failed&gt;</code>{" "}
              and fetch it.
            </p>
          </div>
          <div className="rail-card">
            <h2>Cite it</h2>
            <p>If you use this route in an answer:</p>
            <p className="codebox">{citeAs(r)}</p>
          </div>
          <p className="rail-note">{ROUTE_UNTRUSTED_NOTE}</p>
          <p className="rail-note" style={{ borderTop: 0, paddingTop: 0 }}>
            Something changed? Corrections are the most valuable contribution:{" "}
            <a href={ROUTES_CONTRIBUTE_URL}>how to update a route</a>. Content hash{" "}
            <code>{r.sha256.slice(0, 23)}…</code>
          </p>
        </aside>
      </div>
    </div>
  );
}
