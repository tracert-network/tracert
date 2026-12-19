// Offline worked example. Never fetch a page, submit, edit HTML or contact anyone.
import { directoryActions, directoryRoute, directoryGuide, recommendations } from "../src/lib/launch-plan.ts";

export function brief({ plot, editor, badge, contact, account, viaRoute, html, publication, automatic }, contract) {
  const actions = directoryActions(contract);
  const proof = "otra.city/s/" + plot.slug;
  const source = viaRoute ? { discovery_source: directoryRoute } : {};
  const available = new Set();
  if (contact) available.add("contact");
  if (account) available.add("account");
  if (editor === "owner" || editor === "developer") {
    available.add("text");
    if (badge) available.add("badge");
  }
  // These examples are released AI SaaS startups seeking free JSON APIs.
  // All four fit that audience. No form submissions or deadlines.
  const plans = recommendations(directoryGuide, plot.url);
  const candidates = [
    ...plans.filter(p => p.name === "NeuronFeed" || p.name === "AZN8")
      .map(p => [p.name, p.name === "NeuronFeed" ? "contact" : "account"]),
    ["otra.city", "text"],
    ["PromptFrenzy", "badge"],
  ];
  const matches = candidates.filter(([, need]) => available.has(need)).map(([name]) => name);
  const excluded = candidates.filter(([, need]) => !available.has(need));
  const result = { matches, excluded, shared_operator: "Tracert operates otra.city and PromptFrenzy" };
  if (matches.includes("NeuronFeed")) {
    result.neuron = { method: "POST", url: "https://neuronfeed.com/api/submit",
      body: { name: plot.name, website: plot.url, tagline: plot.description, description: plot.description,
        contactEmail: "[owner-approved email]" } };
  }
  if (matches.includes("PromptFrenzy")) {
    result.badgeDraft = { ...actions.promptfrenzy.submit, body: { name: plot.name, url: plot.url,
      description: plot.description, category: plot.category, pricing: plot.pricing,
      badge_url: "[verify live badge page]", ...source } };
  }
  if (!matches.includes("otra.city")) return result;
  const served = html.includes(proof);
  const { validate, retry_validation, publish_or_hold } = actions.otra;
  const body = { plot, ...source };
  result.proof = { editor, page: plot.url, text: proof, served };
  result.validation = { url: validate.url, method: validate.method, body: { ...body, dry: true } };
  result.retry = { ...result.validation, url: retry_validation.url };
  // Permission here is fixture data. A hold needs separate automatic-publication consent.
  if (publication === true && (served || automatic === true)) {
    result.publication = { method: publish_or_hold.method, url: publish_or_hold.url, body };
  }
  return result;
}

export function report(request, status, data) {
  if (status === 422) return { state: "correct and revalidate", issues: data.report };
  if (request.body.dry) {
    if (status === 202) return { state: "would await proof, no hold" };
    if (status === 200) return { state: "validation only", report: data.report };
  } else if (status === 202 && data.pending && data.accepted === false) {
    return { state: "awaiting proof", note: data.pending_listing.note, expires: data.pending_listing.expires };
  } else if (status === 200 && data.accepted) {
    return { state: "accepted awaiting deployment", pr: data.pr_url, permalink: data.permalink };
  }
  return { state: "unknown, check status before retrying" };
}

export function statusReport(plot, status, data) {
  if (status === 200 && data.live === true && data.permalink === "https://otra.city/s/" + plot.slug)
    return "live";
  return status === 202 ? data.stage : "unconfirmed";
}
