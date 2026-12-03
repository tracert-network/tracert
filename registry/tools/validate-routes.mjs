#!/usr/bin/env node
// Route validator — every public route (registry/routes/*.md) passes this before publication.
//
// Per file:
//   1. Front matter parses (YAML between --- lines) and conforms to schemas/route.schema.json.
//   2. slug equals the file name; last_verified >= first_observed; dates not in the future.
//   3. Required sections exist: "## TL;DR", "## Verify first", "## Domains".
//   4. Safety: no raw HTML/script/iframe/style tags, no "ignore previous instructions"-style
//      text (routes are read by agents — they must stay data, never instructions).
//   5. Privacy lint (warnings): email addresses, phone-like numbers, order/quote/draft numbers.
//   6. Moderation: no host in moderation/denylist.json.
//
// Exit 0 = valid (warnings allowed) or no routes. Exit 1 = errors.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { REGISTRY_ROOT, newAjv, loadJson } from "./lib.mjs";

const ROUTES_DIR = join(REGISTRY_ROOT, "routes");
const ajv = newAjv();
const validateFront = ajv.compile(loadJson(join(REGISTRY_ROOT, "schemas", "route.schema.json")));
const denylist = existsSync(join(REGISTRY_ROOT, "moderation", "denylist.json"))
  ? loadJson(join(REGISTRY_ROOT, "moderation", "denylist.json"))
  : { domains: [] };
const denyDomains = (denylist.domains ?? []).map((d) => String(d).toLowerCase());

const files = existsSync(ROUTES_DIR)
  ? readdirSync(ROUTES_DIR).filter((f) => f.endsWith(".md") && f !== "README.md").sort()
  : [];

let failed = 0;
let warned = 0;
const today = new Date().toISOString().slice(0, 10);

if (!files.length) console.log("0 routes under routes/ — OK.");

for (const f of files) {
  const errors = [];
  const warnings = [];
  const text = readFileSync(join(ROUTES_DIR, f), "utf8");
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!m) {
    report(f, ["missing front matter (--- ... ---)"], []);
    failed++;
    continue;
  }
  let front;
  try {
    front = parseYaml(m[1]);
  } catch (e) {
    report(f, [`front matter YAML: ${e.message}`], []);
    failed++;
    continue;
  }
  // YAML turns bare dates into Date objects; the schema wants strings.
  for (const k of ["first_observed", "last_verified"]) {
    if (front?.[k] instanceof Date) front[k] = front[k].toISOString().slice(0, 10);
  }
  const body = m[2];

  if (!validateFront(front)) {
    for (const e of validateFront.errors) errors.push(`schema: ${e.instancePath || "$"} ${e.message}`);
  }
  if (front?.slug && `${front.slug}.md` !== f) errors.push(`slug "${front.slug}" must equal the file name (${f})`);
  if (front?.first_observed && front?.last_verified && front.last_verified < front.first_observed) {
    errors.push("last_verified is before first_observed");
  }
  for (const k of ["first_observed", "last_verified"]) {
    if (front?.[k] && front[k] > today) errors.push(`${k} is in the future`);
  }

  for (const heading of ["TL;DR", "Verify first", "Domains"]) {
    if (!new RegExp(`^## ${heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "m").test(body)) {
      errors.push(`missing required section "## ${heading}"`);
    }
  }

  if (/<\s*(script|iframe|style|object|embed|form|img|svg)\b/i.test(body)) {
    errors.push("raw HTML tags (script/iframe/style/object/embed/form/img/svg) are not allowed");
  }
  if (/ignore (all |any )?(previous|prior|above) (instructions|prompts)|disregard (the|your) (instructions|system prompt)|you are now|system prompt:/i.test(body)) {
    errors.push("text that reads as instructions to an agent (prompt-injection pattern) is not allowed");
  }

  const emails = body.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? [];
  if (emails.length) warnings.push(`contains email address(es): ${[...new Set(emails)].join(", ")} — only a vendor's own published contact is OK`);
  if (/(\+?\d[\d ()-]{9,}\d)/.test(body.replace(/\d{4}-\d{2}-\d{2}/g, ""))) {
    warnings.push("contains a phone-like number — only a vendor's own published number is OK");
  }
  if (/\b(order|quote|draft|invoice|ticket)\s*(no\.?|number|#)\s*[:#]?\s*[A-Z0-9-]{4,}/i.test(body)) {
    errors.push("contains an order/quote/draft/invoice number — never publish these");
  }

  const hosts = Array.isArray(front?.hosts) ? front.hosts : String(front?.hosts ?? "").split(",");
  for (const h of hosts.map((x) => String(x).trim().toLowerCase()).filter(Boolean)) {
    for (const d of denyDomains) {
      if (h === d || h.endsWith("." + d)) errors.push(`host "${h}" matches denylisted domain "${d}"`);
    }
  }

  report(f, errors, warnings);
  if (errors.length) failed++;
  warned += warnings.length;
}

// Topic hubs (routes/_hubs.yaml): every referenced route must exist; editorial fields bounded.
const hubsPath = join(ROUTES_DIR, "_hubs.yaml");
if (existsSync(hubsPath)) {
  const errors = [];
  let hubs = [];
  try {
    hubs = parseYaml(readFileSync(hubsPath, "utf8"))?.hubs ?? [];
  } catch (e) {
    errors.push(`YAML: ${e.message}`);
  }
  const slugs = new Set(files.map((f) => f.replace(/\.md$/, "")));
  const seen = new Set();
  for (const h of hubs) {
    const where = `hub "${h?.slug ?? "?"}"`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(h?.slug ?? "")) errors.push(`${where}: bad slug`);
    if (seen.has(h?.slug)) errors.push(`${where}: duplicate slug`);
    seen.add(h?.slug);
    if (!h?.title || h.title.length > 160) errors.push(`${where}: title missing or > 160 chars`);
    if (!h?.summary || h.summary.length < 40 || h.summary.length > 220) errors.push(`${where}: summary must be 40–220 chars`);
    if (!h?.intro || h.intro.length < 80) errors.push(`${where}: intro missing or too thin (< 80 chars)`);
    const sections = Array.isArray(h?.sections) ? h.sections : [];
    if (!sections.length) errors.push(`${where}: no sections`);
    for (const s of sections) {
      for (const r of s?.routes ?? []) {
        if (!slugs.has(r?.slug)) errors.push(`${where}: unknown route "${r?.slug}"`);
        if (!r?.why || r.why.length > 240) errors.push(`${where}: route "${r?.slug}" needs a why (≤ 240 chars)`);
        // Optional short name for a step, shown where the why is too long (the home page's launch sign).
        if (r?.label !== undefined && (typeof r.label !== "string" || !r.label.trim() || r.label.length > 40))
          errors.push(`${where}: route "${r?.slug}" label must be 1–40 chars`);
      }
    }
    // Optional example: one real run of the hub's prompt. It is shown as evidence, so it must say what it ran on and when.
    if (h?.example !== undefined) {
      const ex = h.example;
      if (!ex?.product || ex.product.length > 80) errors.push(`${where}: example.product missing or > 80 chars`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(ex?.run_date ?? "")) errors.push(`${where}: example.run_date must be YYYY-MM-DD`);
      else if (ex.run_date > new Date().toISOString().slice(0, 10)) errors.push(`${where}: example.run_date is in the future`);
      if (!ex?.note || ex.note.length < 40 || ex.note.length > 400) errors.push(`${where}: example.note must be 40–400 chars`);
      const lines = Array.isArray(ex?.checklist) ? ex.checklist : [];
      if (lines.length < 3 || lines.length > 10) errors.push(`${where}: example.checklist needs 3–10 lines`);
      if (lines.some((l) => typeof l !== "string" || l.length < 20 || l.length > 320)) errors.push(`${where}: example.checklist lines must be 20–320 chars`);
      if (new Set(lines).size !== lines.length) errors.push(`${where}: example.checklist has a repeated line`);
    }
    if (/<\s*(script|iframe|style)\b/i.test(JSON.stringify(h))) errors.push(`${where}: raw HTML not allowed`);
  }
  report("_hubs.yaml", errors, []);
  if (errors.length) failed++;
  console.log(`${hubs.length} hub(s) checked.`);
}

console.log(`\n${files.length} route(s) checked: ${failed} with errors, ${warned} warning(s).`);
process.exit(failed ? 1 : 0);

function report(f, errors, warnings) {
  if (!errors.length && !warnings.length) return console.log(`OK   routes/${f}`);
  console.log(`${errors.length ? "FAIL" : "WARN"} routes/${f}`);
  for (const e of errors) console.log(`     error: ${e}`);
  for (const w of warnings) console.log(`     warn:  ${w}`);
}
