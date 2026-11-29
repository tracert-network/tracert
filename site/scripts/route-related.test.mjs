// Cross-link tests for src/lib/route-related.ts. The exact cases use a small
// fixture; the invariants run against the committed snapshots
// (src/generated/routes.json and route-hubs.json). Run: npm test.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { relatedInHubs } from "../src/lib/route-related.ts";

const read = (name) => JSON.parse(readFileSync(new URL(`../src/generated/${name}`, import.meta.url), "utf8"));
const ROUTES = read("routes.json");
const HUBS = read("route-hubs.json");

const isSequence = (heading) => heading === "Steps";
const FIXTURE = [
  {
    slug: "launch",
    title: "Launch",
    sections: [
      {
        heading: "Steps",
        routes: [
          { slug: "index", why: "First." },
          { slug: "unpublished", why: "Not live." },
          { slug: "directories", why: "Second." },
          { slug: "communities", why: "Last." },
        ],
      },
      { heading: "By type", routes: [{ slug: "extensions", why: "Extensions." }, { slug: "directories", why: "Listed twice." }] },
    ],
  },
  { slug: "other", title: "Other", sections: [{ heading: "Steps", routes: [{ slug: "parcels", why: "Post it." }] }] },
];
const known = (slug) => slug !== "unpublished";

test("a route in a sequence gets its step and the rest of the hub in hub order", () => {
  const [group, ...rest] = relatedInHubs(FIXTURE, "directories", known, isSequence);
  assert.equal(rest.length, 0);
  assert.equal(group.hub.slug, "launch");
  // The unpublished entry is skipped, so this is step 2 of 3, as on the hub page.
  assert.deepEqual(group.position, { heading: "Steps", step: 2, total: 3 });
  assert.deepEqual(group.sections, [
    {
      heading: "Steps",
      sequence: true,
      routes: [
        { slug: "index", step: 1, why: "First." },
        { slug: "communities", step: 3, why: "Last." },
      ],
    },
    { heading: "By type", sequence: false, routes: [{ slug: "extensions", step: null, why: "Extensions." }] },
  ]);
});

test("a route outside the sequence has no step of its own", () => {
  const [group] = relatedInHubs(FIXTURE, "extensions", known, isSequence);
  assert.equal(group.position, null);
  assert.deepEqual(group.sections.map((s) => s.routes.map((r) => r.slug)), [["index", "directories", "communities"]]);
});

test("no block for a route in no hub, or alone in its hub", () => {
  assert.deepEqual(relatedInHubs(FIXTURE, "not-in-a-hub", known, isSequence), []);
  assert.deepEqual(relatedInHubs(FIXTURE, "parcels", known, isSequence), []);
});

test("published routes: links never point at the route itself, a missing route, or the same route twice", () => {
  const published = new Set(ROUTES.map((r) => r.slug));
  for (const r of ROUTES) {
    for (const group of relatedInHubs(HUBS, r.slug, (s) => published.has(s), () => false)) {
      const slugs = group.sections.flatMap((s) => s.routes.map((x) => x.slug));
      assert.ok(slugs.length > 0, r.slug);
      assert.ok(!slugs.includes(r.slug), `${r.slug} links to itself`);
      assert.equal(new Set(slugs).size, slugs.length, `${r.slug} repeats a link`);
      for (const s of slugs) assert.ok(published.has(s), `${r.slug} links to unpublished ${s}`);
    }
  }
});
