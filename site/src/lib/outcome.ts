// What an outcome report can say, and how a GET report is read from a URL.
// No imports, so the request proxy and the tests can use it as it is.

export const OUTCOMES = ["worked", "partly_worked", "stale", "failed"] as const;
export type Outcome = (typeof OUTCOMES)[number];

const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;

export interface OutcomeQuery {
  slug: string;
  outcome: string;
  steps_taken?: number;
  /** The URL carried a note. A note is never taken from a URL, so it is dropped. */
  has_note: boolean;
}

/**
 * The query string of GET /api/routes/outcome. Undefined when it names neither
 * a route nor an outcome: that request is asking how the endpoint works.
 */
export function readOutcomeQuery(q: URLSearchParams): OutcomeQuery | undefined {
  if (!q.has("slug") && !q.has("outcome")) return undefined;
  const steps = (q.get("steps_taken") ?? "").trim();
  return {
    slug: (q.get("slug") ?? "").trim(),
    outcome: (q.get("outcome") ?? "").trim(),
    steps_taken: /^\d{1,5}$/.test(steps) ? Number(steps) : undefined,
    has_note: q.has("note"),
  };
}

/** A route name with the shape of a slug. Whether the route exists is checked by the handler. */
export function isSlug(slug: string): boolean {
  return SLUG.test(slug);
}

/**
 * True when the query is a whole report: a slug and one of the four outcomes.
 * A slug alone asks for the report URLs, and a placeholder such as
 * `outcome=OUTCOME` is not a report.
 */
export function isOutcomeReport(q: OutcomeQuery | undefined): q is OutcomeQuery & { outcome: Outcome } {
  return !!q && isSlug(q.slug) && (OUTCOMES as readonly string[]).includes(q.outcome);
}
