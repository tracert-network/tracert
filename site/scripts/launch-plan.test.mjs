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
