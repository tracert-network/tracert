import test from "node:test";
import assert from "node:assert/strict";
import { guides, isGuide, productURL, recommendations, listingMatch } from "../src/lib/launch-plan.ts";
import { deliver, mailConfig, reserve, ticket } from "../src/lib/plan-mail.ts";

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
  assert.equal(Object.keys(guides).length, 5);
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

import {
  apiRows,
  listingKey,
  startupSlugs,
  possibleStartup,
  duplicateGuide,
  isEntry,
  plannerBeacon,
} from "../src/lib/launch-plan.ts";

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
  for (const event of ["launch_plan_built", "launch_plan_dialog_opened"]) {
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
