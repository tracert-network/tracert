import {
  apiRows,
  listingKey,
  startupSlugs,
  possibleStartup,
  duplicateGuide,
  isEntry,
  plannerBeacon,
  planDownload,
} from "../src/lib/launch-plan.ts";

import test from "node:test";
import assert from "node:assert/strict";
import { guides, isGuide, productURL, recommendations, listingMatch } from "../src/lib/launch-plan.ts";
import { deliver, mailConfig, reserve, ticket } from "../src/lib/plan-mail.ts";

import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { directoryActions, directoryGuide, directoryRoute } from "../src/lib/launch-plan.ts";
import { brief, report, statusReport } from "./directory-brief.mjs";

test("only accept public product links without secrets or tracking", () => {
  assert.equal(productURL(" Example.com/app "), "https://example.com/app");
  for (const input of [
    null,
    "",
    "ftp://example.com",
    "javascript:alert(1)",
    "example.com/?token=abc",
    "example.com#key",
    "https://user@site.org",
    "127.0.0.1",
    "[::1]",
    "localhost",
    "a.internal",
    "localhost:3000",
    "abc.com:9000",
  ]) {
    assert.equal(productURL(input), null, input);
  }
});

test("each guide offers three different sources and a draft for this product", () => {
  assert.equal(Object.keys(guides).length, 6);
  assert.equal(isGuide("__proto__"), false);
  const url = "https://github.com/acme/clock";
  for (const guide of Object.keys(guides)) {
    const steps = recommendations(guide, url);
    assert.equal(steps.length, 3);
    assert.equal(new Set(steps.map((s) => s.source)).size, 3);
    assert.ok(steps.every((s) => s.source.startsWith("https://")));
    assert.ok(steps.some((s) => s.draft?.includes(url)));
  }
});

test("listing match requires the same path and a safe directory slug", () => {
  const rows = [{ url: "http://www.github.com/acme/one/", slug: "one" }];
  assert.equal(listingMatch("https://github.com/acme/one", rows), "https://www.promptfrenzy.com/directory/one");
  assert.equal(listingMatch("https://github.com/acme/two", rows), null);
  assert.equal(listingMatch(rows[0].url, [{ ...rows[0], slug: "../elsewhere" }]), null);
});

const config = {
  secret: "a".repeat(32),
  account: "example",
  key: "test",
  redis: "https://example.invalid",
  token: "test",
};
test("rate limit fails closed without putting addresses into Redis keys", async (t) => {
  t.mock.method(globalThis, "fetch", async (_, init) => {
    assert.doesNotMatch(init.body, /example.com|203\.0\.113\.1/);
    return Response.json({ result: 0 });
  });
  assert.equal(await reserve(config, "demo@example.com", "203.0.113.1"), false);
  globalThis.fetch.mock.mockImplementation(async () => Response.json({ error: "unavailable" }));
  await assert.rejects(reserve(config, "demo@example.com", "203.0.113.1"));
});

test("transactional delivery disables tracking and checks the recipient receipt", async (t) => {
  const id = ticket();
  assert.match(id, /^[a-f0-9]{64}$/);
  const send = () => deliver(config, "demo@example.com", id, "plan");
  t.mock.method(globalThis, "fetch", async (_, init) => {
    const body = JSON.parse(init.body);
    assert.equal(init.headers["Idempotency-Key"], id);
    assert.deepEqual(body.tracking, { open: false, click: false });
    assert.deepEqual(body.recipients, [{ email: "demo@example.com" }]);
    return Response.json({ data: [{ id: "test", status: "queued", error: null }] });
  });
  await send();
  globalThis.fetch.mock.mockImplementation(async () =>
    Response.json({ data: [{ id: "failed", status: "rejected" }] }),
  );
  await assert.rejects(send());
});

test("the duplicate guide is an entry, never a recommendation category", () => {
  assert.ok(isEntry(duplicateGuide));
  assert.ok(!isGuide(duplicateGuide));
  assert.ok(Object.keys(guides).every(isEntry));
});

test("only allowlisted browser stages and guide slugs reach planner analytics", () => {
  const beacon = (event, entry = duplicateGuide) =>
    plannerBeacon(
      JSON.stringify({ event, entry, url: "https://private.example", email: "test@example.org", id: "private" }),
    );
  for (const event of ["launch_plan_built", "launch_plan_dialog_opened", "launch_plan_download_clicked"]) {
    assert.deepEqual(beacon(event), {
      name: event,
      params: { route_slug: duplicateGuide, path: "/routes/" + duplicateGuide },
    });
  }
  for (const event of [
    "launch_plan_requested",
    "launch_plan_confirmed",
    "launch_plan_opt_in_requested",
    "launch_plan_unsubscribed",
  ])
    assert.equal(beacon(event), undefined);
  assert.equal(beacon("launch_plan_built", "attacker.com"), undefined);
  assert.equal(plannerBeacon("bad"), undefined);
});

test("Public APIs indexes only public URL rows, preserving distinct project paths", () => {
  const rows = apiRows(`### Science & Math
| [One](https://www.github.com/group/one/) | documentation |
| [Secret](https://example.org/?key=secret) | ignore |
| [Bad](javascript:alert(1)) | ignore |`);
  assert.deepEqual(rows, [[listingKey("http://github.com/group/one"), "science--math"]]);
  assert.notEqual(rows[0][0], listingKey("http://github.com/group/two"));
  assert.equal(apiRows("<html>unavailable</html>"), null);
});

test("NeuronFeed allows only safe profile links and suggests former names on simple domains", () => {
  const slugs = startupSlugs(
    "  https://neuronfeed.com/startups/manufact-formerly-mcp-use\n  https://neuronfeed.com/startups/../other\n  https://neuronfeed.com/startups/openai",
  );
  assert.deepEqual(slugs, ["manufact-formerly-mcp-use", "openai"]);
  assert.ok(possibleStartup("https://mcp-use.com", slugs).endsWith("manufact-formerly-mcp-use"));
  assert.ok(possibleStartup("https://www.openai.com/", slugs).endsWith("/openai"));
  for (const url of ["https://openai.com/app", "https://openai.example.org", "https://github.com/openai/repo"])
    assert.equal(possibleStartup(url, slugs), undefined);
  assert.equal(startupSlugs("unavailable"), null);
});

test("preview deployments cannot send even with credentials", (t) => {
  const original = process.env;
  t.after(() => {
    process.env = original;
  });
  process.env = {
    VERCEL_ENV: "preview",
    AHASEND_ACCOUNT_ID: "test",
    AHASEND_API_KEY: "test",
    PLAN_REDIS_URL: config.redis,
    PLAN_REDIS_TOKEN: "test",
    PLAN_HASH_SECRET: config.secret,
  };
  assert.equal(mailConfig(), null);
  process.env.VERCEL_ENV = "production";
  assert.ok(mailConfig());
});

const contract = { submit: { method: "POST", url: "https://otra.city/api/plots/submit" } };
const tagged = contract.submit.url + "?ref=tracert.site";
const pf = "https://www.promptfrenzy.com/api/directory/submit?ref=tracert.site";
const plot = {
  slug: "field-notes", name: "Field Notes", url: "https://notes.example.org/",
  builder: "Field Notes team", category: "productivity", pricing: "freemium",
  description: "Transcribes interviews and groups notes by speaker.",
};
const pending = { accepted: false, pending: true, pending_listing: {
  note: "Add otra.city/s/field-notes to https://notes.example.org/", expires: "2027-01-01T12:00:00Z",
} };
const sample = { plot, viaRoute: true, html: "<p>Field Notes</p>" };

test("owner can deploy HTML: dry correction, approved submission, deployment, live", () => {
  const owner = { ...sample, editor: "owner", badge: true, html: "<p>otra.city/s/field-notes</p>" };
  const draft = brief(owner, contract);
  assert.deepEqual(draft.matches, ["otra.city", "PromptFrenzy"]);
  assert.equal(draft.publication, undefined);
  assert.equal(draft.badgeDraft.url, pf);
  assert.equal(draft.badgeDraft.body.discovery_source, directoryRoute);
  assert.equal(directoryActions(contract).promptfrenzy.retry.url, pf);
  assert.equal(draft.proof.served, true);
  const bad = brief({ ...owner, plot: { ...plot, name: "x".repeat(25) } }, contract);
  assert.deepEqual(report(bad.validation, 422, { report: ["FAIL name"] }),
    { state: "correct and revalidate", issues: ["FAIL name"] });
  const approved = brief({ ...owner, publication: true }, contract);
  for (const req of [bad.validation, approved.retry, approved.publication]) {
    assert.equal(req.method, "POST");
    assert.equal(req.url, tagged);
    assert.equal(req.body.discovery_source, directoryRoute);
    assert.equal(req.body.plot.discovery_source, undefined);
  }
  assert.deepEqual(approved.retry.body, { plot, discovery_source: directoryRoute, dry: true });
  assert.equal(report(approved.retry, 200, { report: ["PASS"] }).state, "validation only");
  assert.equal("dry" in approved.publication.body, false);
  const permalink = "https://otra.city/s/field-notes";
  const accepted = { accepted: true, pr_url: "https://example.org/pr/1", permalink };
  assert.deepEqual(report(approved.publication, 200, accepted),
    { state: "accepted awaiting deployment", pr: accepted.pr_url, permalink });
  assert.equal(statusReport(plot, 202, { stage: "deploying" }), "deploying");
  assert.equal(statusReport(plot, 200, { live: false, permalink }), "unconfirmed");
  assert.equal(statusReport(plot, 200, { live: true, permalink }), "live");
});

test("developer needed: dry 202 holds nothing, real 202 requires explicit consent and returns note", () => {
  const developer = { ...sample, editor: "developer", publication: true };
  const draft = brief(developer, contract);
  assert.deepEqual(draft.matches, ["otra.city"]);
  assert.equal(draft.proof.served, false);
  assert.equal(report(draft.validation, 202, pending).state, "would await proof, no hold");
  assert.equal(draft.publication, undefined);
  const approved = brief({ ...developer, automatic: true }, contract);
  assert.equal(approved.publication.url, tagged);
  assert.equal("dry" in approved.publication.body, false);
  assert.deepEqual(report(approved.publication, 202, pending), { state: "awaiting proof", ...pending.pending_listing });
  assert.equal(directoryActions(contract).otra.publish_or_hold.automatic_publication_days, 14);
  assert.equal("discovery_source" in brief({ ...developer, viaRoute: false }, contract).validation.body, false);
});

test("no links and no editor: only eligible alternatives, no hold even with approval", () => {
  const locked = brief({ ...sample, editor: "none", contact: true, account: true, publication: true, automatic: true }, contract);
  assert.deepEqual(locked.matches, ["NeuronFeed", "AZN8"]);
  assert.equal(locked.neuron.body.website, plot.url);
  for (const key of ["validation", "publication", "retry", "badgeDraft"]) assert.equal(key in locked, false);
  assert.deepEqual(brief({ ...sample, editor: "owner", badge: false }, contract).matches, ["otra.city"]);
  assert.throws(() => directoryActions({ submit: { method: "POST", url: "https://example.org/" } }));
});

test("route and snapshot preserve POST attribution, example bodies and source hash", () => {
  const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
  const raw = read("../../registry/routes/" + directoryGuide + ".md");
  const row = JSON.parse(read("../src/generated/routes.json")).find(r => r.slug === directoryGuide);
  assert.equal(row.raw, raw);
  assert.equal(row.sha256, "sha256:" + createHash("sha256").update(raw).digest("hex"));
  const posts = [...row.body.matchAll(/POST (https:\/\/(?:otra\.city|www\.promptfrenzy\.com)[^`\s]+)/g)];
  assert.deepEqual(posts.map(m => m[1]), [pf, tagged, tagged, tagged]);
  const bodies = [...row.body.matchAll(/```json\n([^]*?)\n```/g)].map(m => JSON.parse(m[1]));
  assert.equal(bodies[1].dry, true);
  for (const body of bodies) assert.equal(body.discovery_source, directoryRoute);
});

test("combined briefs include all three sources, the chosen drafts and private follow-up", () => {
  const url = "https://example.com/demo";
  const channels = ["free-ai-tool-directories", "tool-newsletters-free-submission", "startup-launch-directories"];
  for (const guide of channels) {
    const text = planDownload(guide, url);
    for (const slug of channels) assert.ok(text.includes("/routes/" + slug + "/route.md"));
    for (const step of recommendations(guide, url)) assert.ok(text.includes(step.source));
    assert.ok(text.includes(url));
    assert.match(text, /Tagline:.*[\s\S]*Subject:.*[\s\S]*Availability:/);
    assert.match(text, /Provider receipt.*Verified live URL/);
    assert.match(text, /Draft only/);
  }
  assert.doesNotMatch(planDownload("public-api-directories", url), /Launch brief/);
});
