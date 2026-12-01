// Unit tests for the ownership rules. No network: fetch and DNS are faked.
// Run: npm test (in registry/).
import { test } from "node:test";
import assert from "node:assert/strict";
import { isMaintainer, isPrivateAddress, judgeManifest, verifyOwnership } from "./ownership.mjs";

const PUBLIC = async () => [{ address: "93.184.216.34", family: 4 }];
const okFetch = (body, status = 200) => async () => ({
  ok: status >= 200 && status < 300,
  status,
  text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
});
const manifest = (status, id = "acme.thing") => ({
  provider: { id: "acme", url: "https://acme.example" },
  capability: { id, provenance: { integration_status: status } },
});

test("verifyOwnership: authorized file passes", async () => {
  const r = await verifyOwnership("https://acme.example", "acme", "acme.thing", {
    lookup: PUBLIC,
    fetch: okFetch({ provider: "acme", capabilities: ["acme.thing"] }),
  });
  assert.equal(r.ok, true);
  assert.equal(r.wellKnownUrl, "https://acme.example/.well-known/tracert.json");
});

test("verifyOwnership: 404, wrong provider, missing capability and bad JSON fail with instructions", async () => {
  const cases = [
    [okFetch("not found", 404), /HTTP 404/],
    [okFetch({ provider: "other", capabilities: ["acme.thing"] }), /provider mismatch/],
    [okFetch({ provider: "acme", capabilities: [] }), /not authorized/],
    [okFetch("{nope"), /not valid JSON/],
  ];
  for (const [fetch, re] of cases) {
    const r = await verifyOwnership("https://acme.example", "acme", "acme.thing", { lookup: PUBLIC, fetch });
    assert.equal(r.ok, false);
    assert.match(r.reason, re);
    assert.match(r.message, /Serve https:\/\/acme\.example\/\.well-known\/tracert\.json/);
  }
});

test("verifyOwnership: redirects and fetch errors fail", async () => {
  let seen;
  const r = await verifyOwnership("https://acme.example", "acme", "acme.thing", {
    lookup: PUBLIC,
    fetch: async (_url, init) => {
      seen = init.redirect;
      throw new TypeError("redirect mode is set to error");
    },
  });
  assert.equal(seen, "error");
  assert.equal(r.ok, false);
  assert.match(r.reason, /redirect/);
});

test("verifyOwnership: refuses http, IP literals, private addresses and unresolvable hosts", async () => {
  const neverFetch = async () => assert.fail("must not fetch");
  const http = await verifyOwnership("http://acme.example", "acme", "acme.thing", { lookup: PUBLIC, fetch: neverFetch });
  assert.equal(http.reason, "invalid provider.url");
  const ip = await verifyOwnership("https://93.184.216.34", "acme", "acme.thing", { lookup: PUBLIC, fetch: neverFetch });
  assert.match(ip.reason, /not an IP address/);
  const priv = await verifyOwnership("https://acme.example", "acme", "acme.thing", {
    lookup: async () => [{ address: "169.254.169.254", family: 4 }],
    fetch: neverFetch,
  });
  assert.match(priv.reason, /private or reserved/);
  const none = await verifyOwnership("https://acme.example", "acme", "acme.thing", {
    lookup: async () => {
      throw new Error("ENOTFOUND");
    },
    fetch: neverFetch,
  });
  assert.match(none.reason, /does not resolve/);
  const missing = await verifyOwnership(undefined, "acme", "acme.thing", { lookup: PUBLIC, fetch: neverFetch });
  assert.equal(missing.reason, "no provider.url");
});

test("isPrivateAddress", () => {
  for (const ip of ["10.1.2.3", "127.0.0.1", "169.254.169.254", "172.16.0.1", "192.168.1.1", "100.64.0.1", "::1", "fd00::1", "::ffff:10.0.0.1", "not-an-ip"]) {
    assert.equal(isPrivateAddress(ip), true, ip);
  }
  for (const ip of ["93.184.216.34", "8.8.8.8", "2606:4700::1111"]) assert.equal(isPrivateAddress(ip), false, ip);
});

test("isMaintainer", () => {
  for (const a of ["OWNER", "MEMBER", "COLLABORATOR", "member"]) assert.equal(isMaintainer(a), true, a);
  for (const a of ["CONTRIBUTOR", "FIRST_TIME_CONTRIBUTOR", "FIRST_TIMER", "NONE", undefined]) assert.equal(isMaintainer(a), false, String(a));
});

test("judgeManifest: outside contributor", () => {
  const ok = { ok: true, message: "authorized" };
  const bad = { ok: false, message: "HTTP 404" };
  assert.equal(judgeManifest({ manifest: manifest("first_party"), status: "added", maintainer: false, ownership: ok }).level, "pass");
  assert.equal(judgeManifest({ manifest: manifest("provider_authorized"), status: "added", maintainer: false, ownership: bad }).level, "fail");
  assert.equal(judgeManifest({ manifest: manifest("unofficial"), status: "added", maintainer: false, ownership: null }).level, "fail");
  assert.equal(judgeManifest({ manifest: manifest("byok"), status: "added", maintainer: false, ownership: null }).level, "fail");
  // A verified domain doesn't show who opened the PR: changes to an existing listing are flagged.
  const mod = judgeManifest({ manifest: manifest("first_party"), status: "modified", maintainer: false, ownership: ok });
  assert.equal(mod.level, "warn");
  assert.match(mod.lines.join(" "), /existing listing/);
  assert.equal(judgeManifest({ manifest: manifest(undefined), status: "added", maintainer: false, ownership: null }).level, "warn");
});

test("judgeManifest: maintainers get warnings, never failures", () => {
  const bad = { ok: false, message: "HTTP 404" };
  assert.equal(judgeManifest({ manifest: manifest("first_party"), status: "added", maintainer: true, ownership: bad }).level, "warn");
  assert.equal(judgeManifest({ manifest: manifest("unofficial"), status: "modified", maintainer: true, ownership: null }).level, "pass");
  assert.equal(judgeManifest({ manifest: manifest("first_party"), status: "modified", maintainer: true, ownership: { ok: true, message: "ok" } }).level, "pass");
});
