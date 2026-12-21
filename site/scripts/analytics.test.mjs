// Classifier tests for src/lib/analytics.ts. The names and user agents are
// ones the site has really received: the heuristics exist to sort that traffic,
// so the cases are the evidence. Run: npm test (Node strips the TS types).
import assert from "node:assert/strict";
import { test } from "node:test";
import { beaconPath, beaconSource, browserLooksAutomated, callerFromHeaders, mcpClientKind, mcpEvents, realToolCalls, serverEventBody, tlsContradictsUa, trafficClass, zdrEvent } from "../src/lib/analytics.ts";

const TOOLS = ["search_capabilities", "get_capability", "get_quote", "invoke_capability", "get_execution", "find_routes", "get_route", "report_route_outcome"];
const NOV_2026 = Date.parse("2026-11-09");
const CHROME = (major) => `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36`;
const FIREFOX = (major) => `Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:${major}.0) Gecko/20100101 Firefox/${major}.0`;

test("catalogs, monitors and site crawlers are registry probes", () => {
  const probes = [
    "posthog-mcp-registry-probe", "glama", "mcpbeat", "alalanet-prober", "agentrank-probe",
    // Missed before 2026-11-10, when they were counted as real clients:
    "mcpcost", "mcpmon", "mcp-observatory", "agentrecord-census", "agent-almanac-snapshot", "warden-survey",
    "mcpqueen-grader", "mcp-discovery-measurement", "mcp-ad-measurement", "mcphub-snapshot", "EndpointAudit",
    "reliability-bureau-spike", "mcpyp-incremental", "agent-tools.cloud", "mcpwell.com", "sarnai-sales",
    // A probe word outranks a real-client word ("runtime"):
    "mcp-runtime-engine-auth-probe", "eda-claw-runtime-probe",
  ];
  for (const name of probes) assert.equal(mcpClientKind(name), "registry_probe", name);
});

test("apps, runtimes and generic SDK names stay MCP clients", () => {
  const clients = [
    "claude-ai", "Cursor", "claude.ai", "coda-agent-runtime", "rmcp", "mcp-client", "McpClient", "otter", "quire",
    "github-mcp-client", "retrieval-agent",
  ];
  for (const name of clients) assert.equal(mcpClientKind(name), "mcp_client", name);
});

test("traffic class by user agent", () => {
  const cls = (ua, extra = {}) => trafficClass({ ua, ...extra });
  assert.equal(cls("tracert-internal/1.0"), "internal");
  assert.equal(cls("curl/8.7.1", { internal: true }), "internal");
  assert.equal(cls("Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot"), "ai_assistant");
  assert.equal(cls("Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.4; +https://openai.com/gptbot)"), "crawler");
  assert.equal(cls("python-requests/2.33.0"), "tool");
  assert.equal(cls("curl/8.7.1"), "tool");
  // Self-declared probes used to be lumped in with scripts as "tool".
  assert.equal(cls("AgentRankProbe/0.1 (+https://example.test/developers)"), "registry_probe");
  assert.equal(cls("agent-evidence-scanner/1.0"), "registry_probe");
  assert.equal(cls("FACTANKER-robots-observatory/1.0"), "registry_probe");
  // An MCP client name, when known, decides.
  assert.equal(trafficClass({ ua: "python-requests/2.33.0" }, "glama"), "registry_probe");
  assert.equal(trafficClass({ ua: "node" }, "claude-ai"), "mcp_client");
  // A generic client name doesn't clear a UA that names a catalog (seen 2026-11-17).
  assert.equal(trafficClass({ ua: "StorkMCPDirectory/1.0 (+https://www.stork.ai/mcp)" }, "stork-relay"), "registry_probe");
  // ...but a known app name still wins, and a plain SDK UA stays a client.
  assert.equal(trafficClass({ ua: "StorkMCPDirectory/1.0" }, "claude-ai"), "mcp_client");
  assert.equal(trafficClass({ ua: "python-httpx/0.28.1" }, "mcp"), "mcp_client");
  assert.equal(trafficClass({ ua: CHROME(155), browserHeaders: true }, "stork-relay"), "mcp_client");
});

test("browser user agents: stale, malformed or header-less ones are browser_like", () => {
  const automated = (ua, headers = true) => browserLooksAutomated(ua, headers, NOV_2026);
  // Current releases with browser headers are plausible people.
  assert.equal(automated(CHROME(155)), false);
  assert.equal(automated(CHROME(145)), false);
  assert.equal(automated(FIREFOX(156)), false);
  assert.equal(automated("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Safari/605.1.15"), false);
  assert.equal(automated("Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/155.0.0.0 Mobile/15E148 Safari/604.1"), false);
  // No Sec-Fetch-* and no Accept-Language: a script wearing a browser UA.
  assert.equal(automated(CHROME(155), false), true);
  // Seen on tracert.site, none of them a person:
  assert.equal(automated(CHROME(138)), true);
  assert.equal(automated(CHROME(99)), true);
  assert.equal(automated(FIREFOX(123)), true);
  assert.equal(automated("Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1"), true);
  assert.equal(automated("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_10_1) AppleWebKit/600.2.5 (KHTML, like Gecko) Version/8.0.2 Safari/600.2.5"), true);
  assert.equal(automated("User-Agent:Mozilla/5.0 (Windows NT 6.1; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/50.0.2661.102 Safari/537.36"), true);
  // Unknown headers (a caller built without them) never flag on their own.
  assert.equal(browserLooksAutomated(CHROME(155), undefined, NOV_2026), false);
  // The estimate moves with the date: today's Chrome is stale two years on.
  assert.equal(browserLooksAutomated(CHROME(155), true, Date.parse("2028-11-09")), true);

  assert.equal(trafficClass({ ua: CHROME(47), browserHeaders: true }), "browser_like");
  assert.equal(trafficClass({ ua: CHROME(9999), browserHeaders: true }), "browser");
  assert.equal(trafficClass({ ua: CHROME(9999), browserHeaders: false }), "browser_like");
});

test("a Chrome user agent over a non-Chromium TLS stack is browser_like", () => {
  // Fingerprints seen on tracert.site, Nov 2026 (Vercel Firewall → Traffic).
  const REAL_CHROME = "t13d1516h2_8daaf6152771_d8a2da3f94cd";
  const REAL_CHROME_ECH = "t13d1517h2_8daaf6152771_cb7bf5808d99";
  // 398 of 399 requests from one hosting /24 with a Chrome/145 UA, sending
  // Accept-Language, reading route pages around the clock.
  const SCRIPT = "t13d1011h2_61a7ad8aa9b6_f9531d972513";
  const cls = (ua, ja4) => trafficClass({ ua, browserHeaders: true, ja4 });
  // trafficClass also checks staleness against today, so the class asserts use
  // a far-future major; tlsContradictsUa is checked on the real Chrome/145 UA.
  const V = 9999;

  assert.equal(tlsContradictsUa(CHROME(145), SCRIPT), true);
  assert.equal(tlsContradictsUa(CHROME(145), REAL_CHROME), false);
  assert.equal(cls(CHROME(V), SCRIPT), "browser_like");
  // Real Chrome, with and without the extra extension, is still a person.
  assert.equal(cls(CHROME(V), REAL_CHROME), "browser");
  assert.equal(cls(CHROME(V), REAL_CHROME_ECH), "browser");
  assert.equal(cls(CHROME(V), REAL_CHROME.toUpperCase()), "browser");
  // Edge and Android Chrome share Chromium's cipher list.
  const EDGE = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${V}.0.0.0 Safari/537.36 Edg/${V}.0.0.0`;
  const ANDROID = `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${V}.0.0.0 Mobile Safari/537.36`;
  assert.equal(cls(EDGE, REAL_CHROME), "browser");
  assert.equal(cls(ANDROID, REAL_CHROME), "browser");
  assert.equal(cls(EDGE, SCRIPT), "browser_like");

  // No fingerprint (off Vercel) or a malformed one changes nothing.
  assert.equal(cls(CHROME(V), undefined), "browser");
  assert.equal(cls(CHROME(V), ""), "browser");
  assert.equal(cls(CHROME(V), "not-a-ja4"), "browser");
  assert.equal(cls(CHROME(V), "t13d1011h2_61a7ad8aa9b6"), "browser");
  // Only Chromium claims are checked: Firefox, Safari and iOS Chrome (CriOS,
  // Apple's TLS stack) keep their class whatever the fingerprint says.
  assert.equal(cls(FIREFOX(V), SCRIPT), "browser");
  assert.equal(cls("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15", SCRIPT), "browser");
  assert.equal(cls(`Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/${V}.0.0.0 Mobile/15E148 Safari/604.1`, SCRIPT), "browser");
  // A stale Chrome is browser_like on its own; a good fingerprint doesn't clear it.
  assert.equal(trafficClass({ ua: CHROME(47), browserHeaders: true, ja4: REAL_CHROME }), "browser_like");
  // Crawlers and tools keep their own classes.
  assert.equal(cls("Mozilla/5.0 (compatible; ExaUser/1.0; +https://exauser.crawler.exa.ai)", SCRIPT), "crawler");
});

test("callerFromHeaders reads the TLS fingerprint", () => {
  const headers = (o) => ({ get: (k) => o[k.toLowerCase()] ?? null });
  assert.equal(callerFromHeaders(headers({ "x-vercel-ja4-digest": "t13d1011h2_61a7ad8aa9b6_f9531d972513" })).ja4, "t13d1011h2_61a7ad8aa9b6_f9531d972513");
  assert.equal(callerFromHeaders(headers({})).ja4, undefined);
});

test("real_tool_call: use, not inspection", () => {
  const call = (params) => ({ name: "mcp_request", params: { rpc_method: "tools/call", ...params } });
  const real = (caller, events) => realToolCalls(caller, events, TOOLS);
  const script = { ip: "203.0.113.7", ua: "python-requests/2.33.0" };

  // A script or a known client calling a real tool with a real query counts.
  const hit = real(script, [call({ tool: "find_routes", query: "uk laser cutting quote" })]);
  assert.equal(hit.length, 1);
  assert.deepEqual(
    { name: hit[0].name, tool: hit[0].params.tool, source: hit[0].params.source, query: hit[0].params.query },
    { name: "real_tool_call", tool: "find_routes", source: "mcp", query: "uk laser cutting quote" },
  );
  assert.equal(real(script, [call({ tool: "get_capability", mcp_client: "claude-ai", capability_id: "qr-server.create-qr-code" })]).length, 1);

  // What the first three days actually contained: none of it counts.
  assert.equal(real(script, [call({ tool: "__mcp_index_nonexistent__", mcp_client: "mcp-index" })]).length, 0);
  assert.equal(real(script, [call({ tool: "get_route", mcp_client: "BrickBlueBot", route_slug: "uk-laser-cutting-quotes" })]).length, 0);
  assert.equal(real(script, [call({ tool: "search_capabilities", mcp_client: "mcpyp-incremental", query: "exchange rates" })]).length, 0);
  assert.equal(real(script, [call({ tool: "find_routes", query: "hello world" })]).length, 0);
  assert.equal(real(script, [call({ tool: "find_routes", query: " test " })]).length, 0);
  assert.equal(real({ ...script, internal: true }, [call({ tool: "find_routes", query: "uk laser cutting quote" })]).length, 0);
  assert.equal(real(script, [call({ tool: "find_routes", mcp_client: "tracert-verify", query: "uk laser cutting quote" })]).length, 0);
  // Calls without the argument the tool needs are schema poking. Seen 2026-11-12/13:
  // one python-httpx2 run called every tool, most of them with no arguments.
  const rpc = (name, args) => mcpEvents({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } });
  const httpx = { ip: "203.0.113.9", ua: "python-httpx2/2.14.0" };
  for (const tool of ["get_capability", "get_quote", "invoke_capability", "get_execution", "get_route", "report_route_outcome"]) {
    const ev = rpc(tool, {});
    assert.ok(ev[0].params.missing_arg, tool);
    assert.equal(real(httpx, ev).length, 0, tool);
  }
  assert.equal(real(httpx, rpc("find_routes", { query: "  " })).length, 0);
  assert.equal(real(httpx, rpc("get_execution", { execution_id: "tr_exec_abc" })).length, 1);
  assert.equal(real(httpx, rpc("get_route", { slug: "uk-laser-cutting-quotes" })).length, 1);
  assert.equal(real(httpx, rpc("search_capabilities", { query: "Python documentation" })).length, 1);
  // The value of an argument is never added, only the name of a missing one.
  assert.equal(rpc("get_execution", { execution_id: "tr_exec_abc" })[0].params.execution_id, undefined);
  assert.equal(real(script, [call({ tool: "search_capabilities", mcp_client: "stork-relay", query: "weather in Paris" })]).length, 1);
  assert.equal(real({ ip: "", ua: "StorkMCPDirectory/1.0 (+https://www.stork.ai/mcp)" }, [call({ tool: "search_capabilities", mcp_client: "stork-relay", query: "weather in Paris" })]).length, 0);

  // Listing tools is not a call.
  assert.equal(real(script, [{ name: "mcp_request", params: { rpc_method: "tools/list" } }]).length, 0);

  // The keyless HTTP equivalents.
  const fetch = (params) => ({ name: "agent_fetch", params });
  const search = fetch({ endpoint_type: "routes_search", path: "/api/routes/search", method: "GET", query: "llm api free tiers" });
  const http = real({ ip: "203.0.113.7", ua: "curl/8.7.1" }, [search]);
  assert.equal(http.length, 1);
  assert.deepEqual([http[0].params.tool, http[0].params.source, http[0].params.query], ["find_routes", "http", "llm api free tiers"]);
  assert.equal(real({ ip: "", ua: "Mozilla/5.0 (compatible; MJ12bot/v1.4.8; http://mj12bot.com/)" }, [search]).length, 0);
  assert.equal(real(script, [fetch({ endpoint_type: "routes_search", path: "/api/routes/search", method: "GET" })]).length, 0);
  assert.equal(real(script, [fetch({ endpoint_type: "route_outcome_api", path: "/api/routes/outcome", method: "POST" })]).length, 1);
  assert.equal(real(script, [fetch({ endpoint_type: "route_outcome_api", path: "/api/routes/outcome", method: "GET" })]).length, 0);
  // A GET report: the proxy passes on an outcome only when it is one of the four,
  // so its presence is what separates a report from a read of the endpoint.
  const outcomeGet = (extra) => fetch({ endpoint_type: "route_outcome_api", path: "/api/routes/outcome", method: "GET", ...extra });
  const reported = real({ ip: "203.0.113.7", ua: "curl/8.7.1" }, [outcomeGet({ route_slug: "llm-api-free-tiers", outcome: "worked" })]);
  assert.equal(reported.length, 1);
  assert.deepEqual(
    [reported[0].params.tool, reported[0].params.source, reported[0].params.route_slug, reported[0].params.outcome],
    ["report_route_outcome", "http", "llm-api-free-tiers", "worked"],
  );
  // A slug alone asks for the report URLs. HEAD is a link checker.
  assert.equal(real(script, [outcomeGet({ route_slug: "llm-api-free-tiers" })]).length, 0);
  assert.equal(real(script, [outcomeGet({ method: "HEAD", route_slug: "llm-api-free-tiers", outcome: "worked" })]).length, 0);
  // A crawler that follows a report URL is not reporting.
  assert.equal(real({ ip: "", ua: "Mozilla/5.0 (compatible; MJ12bot/v1.4.8; http://mj12bot.com/)" }, [outcomeGet({ route_slug: "llm-api-free-tiers", outcome: "worked" })]).length, 0);
  assert.equal(real(script, [fetch({ endpoint_type: "llms_txt", path: "/llms.txt", method: "GET" })]).length, 0);
  // Clients that name themselves a test, demo, probe or oracle are not use (audit 2026-12-15).
  // Most such names were already probes by PROBE_WEAK/STRONG; these carry a real client's name too.
  for (const mcp_client of ["claude-code-test", "cursor_demo", "Route Oracle", "langchain liveness", "mcp-test", "testing"]) {
    assert.equal(real(script, [call({ tool: "find_routes", mcp_client, query: "uk laser cutting quote" })]).length, 0, mcp_client);
  }
  assert.equal(real({ ip: "", ua: "demo-agent/1.0" }, [search]).length, 0);
  assert.equal(real({ ip: "", ua: "liveness_probe/0.1" }, [search]).length, 0);
  // Only whole words: these names merely contain one.
  for (const mcp_client of ["claude-ai", "cursor-democracy", "demographics-app", "oracledb-client"]) {
    assert.equal(real(script, [call({ tool: "find_routes", mcp_client, query: "uk laser cutting quote" })]).length, 1, mcp_client);
  }
  assert.equal(real({ ip: "", ua: "attestation-runner/2.0" }, [search]).length, 1);
  // Placeholder queries from a schema filled in without a task.
  for (const query of ["<keywords>", "{query}", "{{query}}", "[query]", "$QUERY", "your query", "Your search query here", "keywords", "query"]) {
    assert.equal(real(script, [call({ tool: "find_routes", query })]).length, 0, query);
  }
  assert.equal(real(script, [call({ tool: "find_routes", query: "keywords research tools" })]).length, 1);
  // POST search (query in the body, so not in a URL) counts the same as GET.
  const post = fetch({ endpoint_type: "routes_search", path: "/api/routes/search", method: "POST", query: "llm api free tiers" });
  assert.equal(real({ ip: "203.0.113.7", ua: "curl/8.7.1" }, [post]).length, 1);
});

test("zero data retention: counted, nothing the call contained is kept", () => {
  const headers = (o) => ({ get: (k) => o[k.toLowerCase()] ?? null });
  assert.equal(callerFromHeaders(headers({ "x-tracert-zdr": "1" })).zdr, true);
  assert.equal(callerFromHeaders(headers({ "x-tracert-zdr": " 1 " })).zdr, true);
  // Route handlers see the proxy's echo in place of the caller's "1".
  assert.equal(callerFromHeaders(headers({ "x-tracert-zdr": "applied" })).zdr, true);
  assert.equal(callerFromHeaders(headers({ "x-tracert-zdr": "0" })).zdr, undefined);
  assert.equal(callerFromHeaders(headers({})).zdr, undefined);

  const ua = "exa-connect/1.0 (+https://exa.ai)";
  const caller = { ip: "203.0.113.20", ua, host: "tracert.site" };
  const search = { name: "agent_fetch", params: { endpoint_type: "routes_search", path: "/api/routes/search", method: "POST", query: "where to list my ai tool", region: "GB" } };
  const call = mcpEvents({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_route", arguments: { slug: "free-ai-tool-directories" } } })[0];
  const cap = mcpEvents({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "get_capability", arguments: { capability_id: "qr-server.create-qr-code" } } })[0];
  const gap = { name: "route_search_gap", params: { query: "find a plumber near me", region: "GB" } };
  const page = { name: "agent_fetch", params: { endpoint_type: "route_md", path: "/routes/free-ai-tool-directories/route.md", method: "GET" } };
  const outcome = { name: "route_outcome", params: { route_slug: "free-ai-tool-directories", outcome: "worked", steps_taken: 4, note: "AZN8 schema moved", source: "http" } };
  const events = [search, call, cap, gap, page, outcome, ...realToolCalls(caller, [search, call], TOOLS)];
  const leaked = ["where to list", "plumber", "GB", "free-ai-tool-directories/route.md", "qr-server", "AZN8", ua, "203.0.113.20"];

  // Without the header everything is recorded as before (that is the demand signal).
  const normal = serverEventBody(caller, events);
  assert.equal(normal.events[0].params.query, "where to list my ai tool");
  assert.equal(normal.events[0].params.user_agent, ua);
  assert.equal(normal.events[0].params.zdr, undefined);
  assert.equal(serverEventBody(caller, events).client_id, normal.client_id);

  // With it: no query, region, path, route read, capability, note or user agent anywhere.
  const zdrCaller = { ...caller, zdr: true };
  const body = serverEventBody(zdrCaller, events);
  const text = JSON.stringify(body);
  for (const s of leaked) assert.ok(!text.includes(s), `leaked ${s}`);
  // ...but the calls are still counted, by endpoint, tool and kind of caller.
  assert.equal(body.events.length, events.length);
  assert.deepEqual(body.events.map((e) => e.name), events.map((e) => e.name));
  assert.equal(body.events[0].params.endpoint_type, "routes_search");
  assert.equal(body.events[0].params.method, "POST");
  assert.equal(body.events[1].params.tool, "get_route");
  assert.equal(body.events[0].params.zdr, 1);
  assert.equal(body.events[0].params.traffic_class, "tool");
  assert.ok(body.events.some((e) => e.name === "real_tool_call" && e.params.tool === "find_routes"));
  // An outcome report keeps the route and verdict the caller sent for keeping, not its note.
  const kept = body.events.find((e) => e.name === "route_outcome").params;
  assert.deepEqual([kept.route_slug, kept.outcome, kept.steps_taken, kept.note], ["free-ai-tool-directories", "worked", 4, undefined]);
  // A single-use analytics id: two zero-retention calls from the same caller don't link.
  assert.notEqual(serverEventBody(zdrCaller, events).client_id, body.client_id);
  assert.notEqual(body.client_id, normal.client_id);
  // The name of a missing argument survives (never a value).
  const poke = mcpEvents({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "get_route", arguments: {} } })[0];
  assert.equal(zdrEvent(poke).params.missing_arg, "slug");
});

test("page ping keeps only the host a visitor came from", () => {
  const from = (referrer) => beaconSource(JSON.stringify({ path: "/", referrer }));
  assert.equal(from("chatgpt.com"), "chatgpt.com");
  assert.equal(from("www.Google.co.uk"), "google.co.uk");
  assert.equal(from("com.google.android.googlequicksearchbox"), "com.google.android.googlequicksearchbox");
  assert.equal(from("tracert.site"), undefined);
  assert.equal(from("www.tracert.site"), undefined);
  assert.equal(from(""), "(none)");
  for (const bad of ["https://chatgpt.com/c/secret", "chatgpt.com/c/secret", "chatgpt.com?q=x", "a@b.com", "10.0.0.1", "intranet", "wiki.corp", "x".repeat(120) + ".com", "<b>.com"])
    assert.equal(from(bad), "(none)", bad);
  for (const none of ["not json", "null", JSON.stringify({ path: "/" }), JSON.stringify({ path: "/", referrer: 5 })])
    assert.equal(beaconSource(none), undefined, none);
});

test("page ping keeps only a plain same-site path", () => {
  assert.equal(beaconPath(JSON.stringify({ path: "/routes/free-ai-tool-directories" })), "/routes/free-ai-tool-directories");
  assert.equal(beaconPath(JSON.stringify({ path: "/" })), "/");
  for (const bad of [
    "not json",
    "null",
    "5",
    JSON.stringify({}),
    JSON.stringify({ path: 42 }),
    JSON.stringify({ path: "https://evil.example/x" }),
    JSON.stringify({ path: "//evil.example/x" }),
    JSON.stringify({ path: "/a b" }),
    JSON.stringify({ path: "/<script>" }),
    JSON.stringify({ path: "/" + "x".repeat(250) }),
  ]) {
    assert.equal(beaconPath(bad), undefined, bad.slice(0, 40));
  }
});
