// Domain-ownership rules shared by the pull-request check
// (check-pr-ownership.mjs) and the daily re-check (reverify-ownership.mjs).
// The submission API applies the same rules in site/src/lib/verify.ts.
//
// A provider proves it controls the domain in provider.url by serving
// https://<host>/.well-known/tracert.json, naming its provider id and listing
// the capability ids that domain vouches for. Wrappers (unofficial / byok)
// can't do that, so only maintainers list them.
import { lookup as dnsLookup } from "node:dns/promises";
import { isIP } from "node:net";

export const WELL_KNOWN = "/.well-known/tracert.json";

/** integration_status values that must be proven with the ownership file. */
export const DOMAIN_VERIFIED = new Set(["first_party", "provider_authorized"]);
/** integration_status values only a maintainer may list. */
export const WRAPPERS = new Set(["unofficial", "byok"]);
/** GitHub author_association values treated as maintainers. */
export const MAINTAINER_ASSOCIATIONS = new Set(["OWNER", "MEMBER", "COLLABORATOR"]);

export function isMaintainer(association) {
  return MAINTAINER_ASSOCIATIONS.has(String(association ?? "").toUpperCase());
}

/**
 * Check that provider.url's domain authorizes the capability.
 * Returns { ok, reason, message, wellKnownUrl? }: `reason` is short (for state
 * files and logs), `message` tells the provider what to do.
 * `deps` lets tests replace the network.
 */
export async function verifyOwnership(providerUrl, providerId, capabilityId, deps = {}) {
  const fetchImpl = deps.fetch ?? globalThis.fetch;
  const lookupImpl = deps.lookup ?? dnsLookup;

  if (!providerUrl) {
    return { ok: false, reason: "no provider.url", message: "provider.url is required, so the domain can be verified." };
  }
  let host;
  try {
    const u = new URL(providerUrl);
    if (u.protocol !== "https:") throw new Error("not https");
    host = u.hostname;
  } catch {
    return { ok: false, reason: "invalid provider.url", message: "provider.url must be a valid https URL." };
  }

  const wellKnownUrl = `https://${host}${WELL_KNOWN}`;
  const howTo =
    `Serve ${wellKnownUrl} (status 200, no redirect) containing ` +
    `{"provider":"${providerId}","capabilities":["${capabilityId}"]}.`;
  const fail = (reason) => ({ ok: false, reason, wellKnownUrl, message: `${wellKnownUrl}: ${reason}. ${howTo}` });

  if (isIP(host)) return fail("provider.url must use a domain name, not an IP address");
  try {
    const addrs = await lookupImpl(host, { all: true });
    if (!addrs.length) return fail("the domain does not resolve");
    if (addrs.some((a) => isPrivateAddress(a.address))) return fail("the domain resolves to a private or reserved address");
  } catch {
    return fail("the domain does not resolve");
  }

  let res;
  try {
    res = await fetchImpl(wellKnownUrl, {
      redirect: "error",
      headers: { Accept: "application/json", "User-Agent": "tracert-ownership-check" },
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return fail("file unreachable (timeout, TLS error or a redirect)");
  }
  if (!res.ok) return fail(`HTTP ${res.status}`);

  let doc;
  try {
    doc = JSON.parse((await res.text()).slice(0, 64 * 1024));
  } catch {
    return fail("the file is not valid JSON");
  }
  if (typeof doc?.provider !== "string" || doc.provider.toLowerCase() !== String(providerId).toLowerCase()) {
    return fail(`provider mismatch (the file must name "${providerId}")`);
  }
  const caps = Array.isArray(doc.capabilities) ? doc.capabilities.map(String) : [];
  if (!caps.includes(capabilityId)) return fail(`capability "${capabilityId}" is not authorized`);
  return { ok: true, reason: "authorized", wellKnownUrl, message: `${wellKnownUrl} authorizes ${capabilityId}.` };
}

/** Private, loopback, link-local, CGNAT, benchmark and reserved ranges. */
export function isPrivateAddress(ip) {
  const v = isIP(ip);
  if (v === 4) {
    const p = ip.split(".").map(Number);
    if (p[0] === 10 || p[0] === 127 || p[0] === 0) return true;
    if (p[0] === 169 && p[1] === 254) return true;
    if (p[0] === 172 && p[1] >= 16 && p[1] <= 31) return true;
    if (p[0] === 192 && p[1] === 168) return true;
    if (p[0] === 192 && p[1] === 0 && p[2] === 0) return true;
    if (p[0] === 100 && p[1] >= 64 && p[1] <= 127) return true; // CGNAT
    if (p[0] === 198 && (p[1] === 18 || p[1] === 19)) return true;
    if (p[0] >= 224) return true; // multicast + reserved
    return false;
  }
  if (v === 6) {
    const lower = ip.toLowerCase();
    if (lower === "::1" || lower === "::") return true;
    if (lower.startsWith("fe80") || lower.startsWith("fc") || lower.startsWith("fd")) return true; // link-local + ULA
    const m = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(lower); // v4-mapped
    if (m) return isPrivateAddress(m[1]);
    return false;
  }
  return true; // not an IP at all: refuse
}

/**
 * Judge one added or changed manifest in a pull request.
 * `ownership` is the verifyOwnership result, or null when none was needed.
 * Returns { level: "pass" | "warn" | "fail", lines: string[] }.
 * Maintainers never fail: what would fail becomes a warning they can overrule.
 */
export function judgeManifest({ manifest, status, maintainer, ownership }) {
  const id = manifest?.capability?.id ?? "(no capability.id)";
  const providerId = manifest?.provider?.id ?? "(no provider.id)";
  const prov = manifest?.capability?.provenance?.integration_status;
  const lines = [];
  let level = "pass";
  const raise = (to, line) => {
    lines.push(line);
    const rank = { pass: 0, warn: 1, fail: 2 };
    if (rank[to] > rank[level]) level = to;
  };
  const failOrWarn = maintainer ? "warn" : "fail";

  if (WRAPPERS.has(prov)) {
    if (maintainer) raise("pass", `${id}: wrapper listing (${prov}) from a maintainer.`);
    else raise("fail", `${id}: wrapper listings (${prov}) are submitted by maintainers only. If you operate the service, use first_party and serve the ownership file.`);
    return { level, lines };
  }
  if (!DOMAIN_VERIFIED.has(prov)) {
    raise("warn", `${id}: provenance.integration_status is "${prov ?? "missing"}"; the validator reports it.`);
    return { level, lines };
  }

  if (ownership?.ok) raise("pass", `${id}: ${ownership.message}`);
  else raise(failOrWarn, `${id}: domain ownership not proven. ${ownership?.message ?? "No result."}`);

  if (status === "modified" && !maintainer) {
    raise("warn", `${id}: this changes an existing listing. The ownership file shows the domain vouches for "${providerId}", not who opened this PR: a maintainer should confirm the author speaks for it.`);
  }
  return { level, lines };
}
