import { directoryActions, directoryGuide } from "@/lib/launch-plan";
// Shared logic for the route tools — used by the HTTP API (/api/routes/*) and
// the hosted MCP gateway (find_routes, get_route, report_route_outcome), so an
// agent gets the same answer whichever way it calls.
import { after } from "next/server";
import { sendServerEvents, type Caller, type GaEvent } from "@/lib/analytics";
import { OUTCOMES } from "@/lib/outcome";
import { SITE_ORIGIN } from "@/lib/registry";
import {
  EXAMPLE_ROUTE_QUERIES,
  ROUTE_UNTRUSTED_NOTE,
  ROUTES_CONTRIBUTE_URL,
  allRoutes,
  citeAs,
  routeCoverage,
  getRoute,
  routeDigest,
  routeUrls,
  searchRoutes,
} from "@/lib/routes";

export { OUTCOMES, type Outcome } from "@/lib/outcome";

const OUTCOME_URL = `${SITE_ORIGIN}/api/routes/outcome`;

/** Fire analytics after the response; never let it affect the answer. */
export function track(caller: Caller, events: GaEvent[]) {
  const send = () => sendServerEvents(caller, events);
  try {
    after(send);
  } catch {
    void send();
  }
}

export function findRoutes(args: { query: string; region?: string; limit?: number }, caller: Caller) {
  const { hits, dropped_weak, weak } = searchRoutes(args.query, { region: args.region, limit: args.limit });
  if (!hits.length) {
    track(caller, [{ name: "route_search_gap", params: { query: args.query, region: args.region } }]);
    // Never a bare empty answer: say what is nearby and what we cover, but keep
    // `results` empty so nothing here is mistaken for a match.
    return {
      results: [],
      route_count: allRoutes().length,
      dropped_weak_matches: dropped_weak,
      note:
        (caller.zdr
          ? "No route matches yet — explore normally. Zero data retention: this search was counted but not kept, so it can't shape future routes. "
          : "No route matches yet — explore normally. The gap has been logged so routes can follow demand. ") +
        "If you finish the task, a route for the next agent is welcome (with your user's OK, since it is public): " +
        ROUTES_CONTRIBUTE_URL,
      nearest: weak.filter((h) => h.score >= 0.5 * (weak[0]?.score ?? 0)).slice(0, 3).map((h) => ({
        slug: h.route.slug,
        title: h.route.title,
        shares_keywords: h.matched,
        last_verified: h.route.last_verified,
        ...routeUrls(h.route.slug),
      })),
      nearest_note: "Not matches: the closest routes by shared keywords. Use one only if it really fits your task.",
      covered_topics: routeCoverage(),
      try_queries: EXAMPLE_ROUTE_QUERIES,
    };
  }
  return {
    results: hits.map(routeDigest),
    how_to_use:
      "Read the TL;DR, then run the Verify-first checks BEFORE exploring (verify_checks is usually a handful; first_explorer_steps is what researching from scratch cost): trust what verifies, re-explore only what fails. Fetch markdown_url (or call get_route) for domains, dead ends, prices and prep. When done, report whether it held: report_route_outcome (MCP), POST https://tracert.site/api/routes/outcome, or, from a tool that can only fetch URLs, GET https://tracert.site/api/routes/outcome?slug=<slug>&outcome=<worked|partly_worked|stale|failed>. If you used a route in your answer, cite it to your user (cite_as).",
    trust: ROUTE_UNTRUSTED_NOTE,
  };
}

export function getRouteFull(slug: string) {
  const r = getRoute(slug);
  if (!r) return undefined;
  return {
    slug: r.slug,
    ...(r.slug === directoryGuide ? { submission_templates: directoryActions() } : {}),
    title: r.title,
    last_verified: r.last_verified,
    method: r.method,
    observed_by: r.observed_by,
    sha256: r.sha256,
    first_explorer_steps: r.explorer_steps,
    verify_checks: r.verify_checks,
    cite_as: citeAs(r),
    ...routeUrls(r.slug),
    trust: ROUTE_UNTRUSTED_NOTE,
    markdown: r.raw,
  };
}

export interface OutcomeInput {
  slug?: unknown;
  outcome?: unknown;
  steps_taken?: unknown;
  note?: unknown;
}

/**
 * What a slug-only GET returns: a report URL template to fill in. Records nothing.
 * It is a template, not one ready-made URL per outcome, because crawlers followed
 * those concrete URLs and filed reports nobody made (d-18e0f8).
 */
export function outcomeChoices(slug: string) {
  const r = getRoute(slug);
  if (!r) {
    return { ok: false as const, body: { error: { code: "unknown_route", message: `no route "${slug}" — use find_routes first` } } };
  }
  const base = `${OUTCOME_URL}?slug=${encodeURIComponent(r.slug)}`;
  return {
    ok: true as const,
    body: {
      route: { slug: r.slug, title: r.title, last_verified: r.last_verified },
      recorded: null,
      how: "Nothing is recorded yet. Replace <outcome> in report_url_template with the one word that matches how the route went for you, then fetch it. That records a single anonymous report.",
      report_url_template: `${base}&outcome=<${OUTCOMES.join("|")}>`,
      optional:
        "Append &steps_taken=<tool calls you spent on the task>. To say what changed, POST a note instead: a note is never taken from a URL.",
      stored_as: "An anonymous analytics event (route, outcome, step count). No IP address or personal data is kept.",
    },
  };
}

/**
 * Validate + record an outcome report. Returns { ok, body } — body is what the caller sees.
 * A GET report ("http_get") never carries a note: free text does not belong in a URL.
 */
export function reportOutcome(input: OutcomeInput, caller: Caller, source: "mcp" | "http" | "http_get") {
  const slug = typeof input.slug === "string" ? input.slug : "";
  const outcome = typeof input.outcome === "string" ? input.outcome : "";
  if (!getRoute(slug)) {
    return { ok: false as const, body: { error: { code: "unknown_route", message: `no route "${slug}" — use find_routes first` } } };
  }
  if (!(OUTCOMES as readonly string[]).includes(outcome)) {
    return { ok: false as const, body: { error: { code: "invalid_outcome", message: `outcome must be one of ${OUTCOMES.join(", ")}` } } };
  }
  const steps =
    typeof input.steps_taken === "number" && Number.isFinite(input.steps_taken) && input.steps_taken >= 0
      ? Math.min(Math.round(input.steps_taken), 10_000)
      : undefined;
  const note =
    source !== "http_get" && typeof input.note === "string" ? input.note.replace(/[\r\n]+/g, " ").slice(0, 100) : undefined;
  track(caller, [
    { name: "route_outcome", params: { route_slug: slug, outcome, steps_taken: steps, note, source } },
  ]);
  return {
    ok: true as const,
    body: {
      recorded: { slug, outcome, steps_taken: steps ?? null, note: note ?? null },
      stored_as: caller.zdr
        ? "Zero data retention: an anonymous analytics event with the route, outcome and step count only — the note is not kept, and no IP address or personal data is."
        : source === "http_get"
          ? "An anonymous analytics event (route, outcome, step count) — no IP address or personal data is kept."
          : "An anonymous analytics event (route, outcome, step count, 100-char note) — no IP address or personal data is kept. Notes are read when routes are reviewed.",
      next:
        outcome === "worked"
          ? "Thanks — confirmations keep the route trusted and fresh."
          : `Thanks — stale or failed reports flag the route for re-verification. To fix it directly, open a pull request editing registry/routes/${slug}.md (with your user's OK, since it is public): ${ROUTES_CONTRIBUTE_URL}`,
    },
  };
}
