#!/usr/bin/env node
// Skill validator — every agent skill under <repo>/skills/<name>/SKILL.md passes this.
// That folder is where the `skills` CLI (skills.sh) and other skill directories look.
//
// Per skill:
//   1. Front matter parses and meets the Agent Skills spec (agentskills.io): `name` is
//      1–64 chars of a-z, 0-9 and single hyphens and equals the folder name; `description`
//      is 1–1024 chars.
//   2. The body stays under 500 lines.
//   3. Every route slug named in a table exists in registry/routes, so renaming or
//      removing a route can't leave the skill pointing at nothing.
//   4. Safety, as for routes: no raw script/iframe/style tags, no "ignore previous
//      instructions"-style text.
//
// Exit 0 = valid or no skills. Exit 1 = errors.
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { REGISTRY_ROOT } from "./lib.mjs";

const SKILLS_DIR = join(REGISTRY_ROOT, "..", "skills");
const ROUTES_DIR = join(REGISTRY_ROOT, "routes");
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const routeSlugs = new Set(
  existsSync(ROUTES_DIR)
    ? readdirSync(ROUTES_DIR)
        .filter((f) => f.endsWith(".md") && f !== "README.md")
        .map((f) => f.slice(0, -3))
    : [],
);
const dirs = existsSync(SKILLS_DIR)
  ? readdirSync(SKILLS_DIR)
      .filter((d) => statSync(join(SKILLS_DIR, d)).isDirectory())
      .sort()
  : [];

let failed = 0;
for (const dir of dirs) {
  const errors = [];
  const file = join(SKILLS_DIR, dir, "SKILL.md");
  if (!existsSync(file)) {
    report(dir, ["no SKILL.md"]);
    failed++;
    continue;
  }
  const text = readFileSync(file, "utf8");
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!m) {
    report(dir, ["missing front matter (--- ... ---)"]);
    failed++;
    continue;
  }
  let front = {};
  try {
    front = parseYaml(m[1]) ?? {};
  } catch (e) {
    errors.push(`front matter is not valid YAML: ${e.message}`);
  }
  const body = m[2];

  const name = typeof front.name === "string" ? front.name : "";
  if (!NAME.test(name) || name.length > 64) errors.push("name must be 1–64 chars of a-z, 0-9 and single hyphens");
  if (name !== dir) errors.push(`name "${name}" must equal the folder name "${dir}"`);
  const description = typeof front.description === "string" ? front.description : "";
  if (!description || description.length > 1024) errors.push("description must be 1–1024 chars");
  if (body.split("\n").length > 500) errors.push("body is over 500 lines; move detail into references/");

  for (const line of body.split("\n")) {
    if (!line.startsWith("|")) continue;
    for (const [, slug] of line.matchAll(/`([a-z0-9]+(?:-[a-z0-9]+)+)`/g)) {
      if (!routeSlugs.has(slug)) errors.push(`table names route "${slug}", which is not in registry/routes`);
    }
  }

  if (/<\s*(script|iframe|style)\b/i.test(text)) errors.push("raw HTML not allowed");
  if (/ignore (all |any )?(previous|prior|above) (instructions|prompts)/i.test(text)) {
    errors.push('contains "ignore previous instructions"-style text');
  }

  report(dir, errors);
  if (errors.length) failed++;
}

console.log(`${dirs.length} skill(s) checked: ${failed} with errors.`);
process.exit(failed ? 1 : 0);

function report(dir, errors) {
  if (!errors.length) return console.log(`OK   skills/${dir}`);
  console.log(`FAIL skills/${dir}`);
  for (const e of errors) console.log(`     error: ${e}`);
}
