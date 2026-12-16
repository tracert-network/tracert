// /api/routes/outcome — report whether a route held. Same as the
// report_route_outcome MCP tool. Records an anonymous analytics event only.
//
//   POST {slug, outcome, steps_taken?, note?}        a report, with an optional note
//   GET  ?slug=…&outcome=…[&steps_taken=…]           the same report, for callers that can only fetch a URL
//   GET  ?slug=…                                     a report URL template to fill in; records nothing
//   GET                                              how the endpoint works; records nothing
//
// The GET report exists because most agents that read a route reach it through
// a fetch tool that cannot POST. A crawler that follows a report URL is not
// reporting, so declared crawlers, registry probes and browser-like callers are
// answered but never recorded by GET, and HEAD records nothing. Browser-like GETs
// are dropped because a spoofed browser UA followed published report URLs (d-18e0f8);
// a POST from a browser-like caller still counts. Pages never print a concrete
// report URL, only the <worked|…> template, and robots.txt disallows this path.
import { callerFromHeaders, trafficClass } from "@/lib/analytics";
import { readOutcomeQuery } from "@/lib/outcome";
import { OUTCOMES, outcomeChoices, reportOutcome } from "@/lib/routes-api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  // A report must reach the server each time, and none of this belongs in a search index.
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

// GET reports only. POST keeps counting browser-like callers.
const NOT_COUNTED = new Set(["crawler", "registry_probe", "browser_like"]);

export function OPTIONS() {
  return new Response(null, { status: 204, headers: HEADERS });
}

// Without this, Next answers HEAD by running GET, and a link checker would file a report.
export function HEAD() {
  return new Response(null, { status: 200, headers: HEADERS });
}

function usage() {
  const url = "https://tracert.site/api/routes/outcome";
  return {
    endpoint: url,
    outcomes: OUTCOMES,
    post: {
      method: "POST",
      body: {
        slug: "route slug from /api/routes/search or /routes.json",
        outcome: OUTCOMES.join(" | "),
        steps_taken: "optional integer: tool calls you spent on the task",
        note: "optional, ≤100 chars: what changed. No personal data, credentials or order numbers.",
      },
    },
    get: {
      method: "GET",
      report: `${url}?slug=<slug>&outcome=<${OUTCOMES.join("|")}>`,
      optional: "&steps_taken=<integer>. A note is never taken from a URL: POST to send one.",
      report_url_template: `${url}?slug=<slug> returns this template for one route and records nothing.`,
    },
    stored_as: "anonymous analytics event; no IP address kept",
  };
}

export function GET(req: Request) {
  const asked = readOutcomeQuery(new URL(req.url).searchParams);
  if (!asked) return Response.json(usage(), { headers: HEADERS });

  if (!asked.outcome) {
    const res = outcomeChoices(asked.slug);
    return Response.json(res.body, { status: res.ok ? 200 : 400, headers: HEADERS });
  }

  const caller = callerFromHeaders(req.headers);
  if (NOT_COUNTED.has(trafficClass(caller))) {
    return Response.json(
      { recorded: null, reason: "Crawlers, registry probes and browser-like GETs are answered but not counted as outcome reports. POST to report from a browser." },
      { headers: HEADERS },
    );
  }
  const res = reportOutcome({ slug: asked.slug, outcome: asked.outcome, steps_taken: asked.steps_taken }, caller, "http_get");
  const body = res.ok && asked.has_note ? { ...res.body, note_dropped: "A note is never taken from a URL. POST to send one." } : res.body;
  return Response.json(body, { status: res.ok ? 200 : 400, headers: HEADERS });
}

export async function POST(req: Request) {
  const text = await req.text();
  if (text.length > 4096) {
    return Response.json({ error: { code: "too_large", message: "body over 4 KB" } }, { status: 413, headers: HEADERS });
  }
  let input: unknown;
  try {
    input = JSON.parse(text);
  } catch {
    return Response.json({ error: { code: "invalid_json", message: "body must be JSON" } }, { status: 400, headers: HEADERS });
  }
  const res = reportOutcome((input ?? {}) as Record<string, unknown>, callerFromHeaders(req.headers), "http");
  return Response.json(res.body, { status: res.ok ? 200 : 400, headers: HEADERS });
}
