#!/usr/bin/env node
// Domain-ownership check for pull requests that add or change capability
// manifests. The submission API checks ownership before it opens a PR; a PR
// opened by hand (usually from a fork) used to skip that, and an unverified
// first_party listing would stay live until the daily re-check suspended it.
//
// Runs from .github/workflows/ownership.yml on pull_request_target, so this
// script and its dependencies come from the BASE branch. The PR's files are
// read as data with `git show`; nothing from the PR is executed or installed.
//
// Env: BASE_SHA, HEAD_SHA (both already fetched), AUTHOR_ASSOCIATION (the PR
// author's association with the repo), GITHUB_STEP_SUMMARY (optional).
// Exit 1 when a non-maintainer's PR breaks a rule; maintainers get warnings.
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { isMaintainer, judgeManifest, verifyOwnership, DOMAIN_VERIFIED } from "./ownership.mjs";

const { BASE_SHA, HEAD_SHA, AUTHOR_ASSOCIATION = "NONE", GITHUB_STEP_SUMMARY } = process.env;
if (!BASE_SHA || !HEAD_SHA) {
  console.error("BASE_SHA and HEAD_SHA are required.");
  process.exit(2);
}

const MANIFEST = /^registry\/providers\/[^/]+\/capabilities\/[^/]+\.ya?ml$/;
const MODERATION = /^registry\/moderation\//;
const maintainer = isMaintainer(AUTHOR_ASSOCIATION);

// Run git from the repository root: pathspecs below are root-relative, and the
// workflow runs this script from registry/.
const TOP = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const git = (...args) => execFileSync("git", args, { cwd: TOP, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });

// name-status against the merge base: A, M, D, or R<score> with old and new paths.
const changes = git("diff", "--name-status", "-M", `${BASE_SHA}...${HEAD_SHA}`, "--", "registry/providers", "registry/moderation")
  .split("\n")
  .filter(Boolean)
  .map((line) => {
    const [code, a, b] = line.split("\t");
    return { code: code[0], path: b ?? a };
  });

const results = []; // { path, level, lines }

for (const { code, path } of changes) {
  if (MODERATION.test(path)) {
    results.push(
      maintainer
        ? { path, level: "pass", lines: ["Moderation file changed by a maintainer."] }
        : { path, level: "fail", lines: ["Moderation files (verification state, denylist) are changed by maintainers only."] },
    );
    continue;
  }
  if (!MANIFEST.test(path)) continue; // schemas and evidence follow their manifest
  if (code === "D") {
    results.push({ path, level: maintainer ? "pass" : "warn", lines: ["This PR removes a listing. A maintainer should confirm the provider asked for it."] });
    continue;
  }

  let manifest;
  try {
    manifest = parseYaml(git("show", `${HEAD_SHA}:${path}`));
  } catch {
    results.push({ path, level: "warn", lines: ["Could not read this manifest as YAML; the validator reports the error."] });
    continue;
  }
  const status = code === "A" ? "added" : "modified";
  const needsFile = DOMAIN_VERIFIED.has(manifest?.capability?.provenance?.integration_status);
  const ownership = needsFile
    ? await verifyOwnership(manifest?.provider?.url, manifest?.provider?.id, manifest?.capability?.id)
    : null;
  results.push({ path, ...judgeManifest({ manifest, status, maintainer, ownership }) });
}

// ---- report ----
const who = maintainer ? `maintainer (${AUTHOR_ASSOCIATION})` : `outside contributor (${AUTHOR_ASSOCIATION})`;
const failed = results.filter((r) => r.level === "fail");
const warned = results.filter((r) => r.level === "warn");

if (!results.length) {
  console.log("No capability manifests or moderation files changed. Nothing to check.");
  summary("### Ownership check\n\nNo capability manifests or moderation files changed.\n");
  process.exit(0);
}

console.log(`Ownership check: ${results.length} file(s), PR by ${who}.`);
for (const r of results) {
  for (const line of r.lines) {
    console.log(`  ${r.level.toUpperCase().padEnd(4)} ${r.path}: ${line}`);
    if (r.level === "fail") console.log(`::error file=${r.path},title=Ownership check::${escape(line)}`);
    if (r.level === "warn") console.log(`::warning file=${r.path},title=Ownership check::${escape(line)}`);
  }
}

const icon = { pass: "✅", warn: "⚠️", fail: "❌" };
summary(
  [
    "### Ownership check",
    "",
    `PR by ${who}. ${failed.length} failing, ${warned.length} with warnings, ${results.length - failed.length - warned.length} passing.`,
    "",
    "| | File | Result |",
    "|---|---|---|",
    ...results.map((r) => `| ${icon[r.level]} | \`${r.path}\` | ${r.lines.map(cell).join("<br>")} |`),
    "",
    "How to prove domain control: [registry/CONTRIBUTING.md](https://github.com/tracert-network/tracert/blob/main/registry/CONTRIBUTING.md#prove-you-control-the-domain).",
    "",
  ].join("\n"),
);
process.exit(failed.length ? 1 : 0);

function summary(md) {
  if (GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, md + "\n");
}
function escape(s) {
  return String(s).replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
}
function cell(s) {
  return String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");
}
