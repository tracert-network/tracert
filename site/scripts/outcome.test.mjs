// Tests for src/lib/outcome.ts: how a GET to /api/routes/outcome is read.
// Run: npm test (Node strips the TS types).
import assert from "node:assert/strict";
import { test } from "node:test";
import { OUTCOMES, isOutcomeReport, isSlug, readOutcomeQuery } from "../src/lib/outcome.ts";

const q = (s) => readOutcomeQuery(new URLSearchParams(s));

test("no slug and no outcome is a question about the endpoint", () => {
  assert.equal(q(""), undefined);
  assert.equal(q("steps_taken=4"), undefined);
  assert.equal(q("utm_source=x"), undefined);
});

test("a slug alone asks for the report URLs and is not a report", () => {
  const asked = q("slug=free-ai-tool-directories");
  assert.deepEqual(asked, { slug: "free-ai-tool-directories", outcome: "", steps_taken: undefined, has_note: false });
  assert.equal(isOutcomeReport(asked), false);
});

test("a slug with one of the four outcomes is a report", () => {
  for (const outcome of OUTCOMES) {
    const asked = q(`slug=free-ai-tool-directories&outcome=${outcome}`);
    assert.equal(isOutcomeReport(asked), true, outcome);
    assert.equal(asked.outcome, outcome);
  }
  assert.equal(q("slug=llm-api-free-tiers&outcome=stale&steps_taken=12").steps_taken, 12);
  assert.equal(q("slug=%20llm-api-free-tiers%20&outcome=%20stale%20").slug, "llm-api-free-tiers");
});

test("a template, a typo or a made-up outcome is not a report", () => {
  for (const s of [
    "slug=free-ai-tool-directories&outcome=OUTCOME",
    "slug=free-ai-tool-directories&outcome=",
    "slug=free-ai-tool-directories&outcome=Worked",
    "slug=free-ai-tool-directories&outcome=worked|stale",
    "slug=free-ai-tool-directories&outcome=%3Cworked%3E",
    "slug=<slug>&outcome=worked",
    "slug=../../etc&outcome=worked",
    "outcome=worked",
  ]) {
    assert.equal(isOutcomeReport(q(s)), false, s);
  }
  assert.equal(isOutcomeReport(undefined), false);
});

test("steps_taken is a plain integer or nothing", () => {
  for (const bad of ["-1", "1.5", "1e3", "abc", "123456", ""]) {
    assert.equal(q(`slug=a&outcome=worked&steps_taken=${bad}`).steps_taken, undefined, bad);
  }
  assert.equal(q("slug=a&outcome=worked&steps_taken=0").steps_taken, 0);
  assert.equal(q("slug=a&outcome=worked&steps_taken=99999").steps_taken, 99999);
});

test("a note in the URL is seen but never read", () => {
  const asked = q("slug=a&outcome=worked&note=my+order+12345");
  assert.equal(asked.has_note, true);
  assert.ok(!JSON.stringify(asked).includes("12345"));
});

test("slug shape", () => {
  for (const ok of ["a", "uk-laser-cutting-quotes", "llm-api-free-tiers", "3d-print"]) assert.equal(isSlug(ok), true, ok);
  for (const bad of ["", "-a", "A", "a b", "a/b", "a".repeat(81), "<slug>"]) assert.equal(isSlug(bad), false, bad);
});
