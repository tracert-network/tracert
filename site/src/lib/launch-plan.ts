// Editorial choices keyed to the guide that brought the visitor here. No product
// page is fetched and no claims about a product are inferred from its hostname.
export const guides = {
  "free-ai-tool-directories": "AI tool",
  "tool-newsletters-free-submission": "Developer tool",
  "agent-skill-directories": "Agent skill",
  "mcp-server-registries": "MCP server",
  "public-api-directories": "Public API",
} as const;
export type Guide = keyof typeof guides;
export function isGuide(value: unknown): value is Guide {
  return typeof value === "string" && Object.hasOwn(guides, value);
}

export function productURL(value: unknown) {
  if (typeof value !== "string" || value.length > 400) return null;
  const raw = value.trim();
  if (!raw || (raw.includes("://") && !/^https?:\/\//i.test(raw)) || /[\s\\?#@]/.test(raw)) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
    if (
      u.port ||
      u.username ||
      u.password ||
      !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(u.hostname) ||
      /\.(local|internal|localhost|invalid|test|example|home|lan)$/.test(u.hostname)
    )
      return null;
    return u.href;
  } catch {
    return null;
  }
}

export function productName(url: string) {
  const u = new URL(url);
  const base = u.hostname.replace(/^www\./, "");
  const path = u.pathname.split("/").filter(Boolean);
  const name = base === "github.com" && path[1] ? path[1] : base.split(".")[0];
  return name[0].toUpperCase() + name.slice(1);
}

// Offline action templates only. A GET contract describes the endpoint, but
// its bare submit.url must never replace a route-derived POST on retry.
export const directoryGuide = "free-ai-tool-directories";
export const directoryRoute = "https://tracert.site/routes/" + directoryGuide + "/route.md";
const cityEndpoint = "https://otra.city/api/plots/submit";
export function directoryActions(contract = { submit: { method: "POST", url: cityEndpoint } }) {
  const { method, url } = contract.submit;
  if (method !== "POST" || url.split("?")[0] !== cityEndpoint) throw new Error("Review changed submit contract");
  const city = cityEndpoint + "?ref=tracert.site";
  const frenzy = "https://www.promptfrenzy.com/api/directory/submit?ref=tracert.site";
  return {
    shared_operator: "Tracert",
    optional_top_level_if_discovered_here: { discovery_source: directoryRoute },
    publication_requires_approval: true,
    otra: {
      proof: "otra.city/s/<slug> in served HTML at plot.url (plain text allowed)",
      validate: { method, url: city, dry: true },
      retry_validation: { method, url: city, dry: true },
      publish_or_hold: {
        method, url: city, automatic_publication_days: 14,
        requires: "Explicit approval to publish and a willing editor. Omit dry. Never retry a pending hold.",
      },
      pending: "Real 202 only. Return pending_listing.note and expiry. Dry 202 creates nothing.",
      corrections: "422: fix the report failures, retry dry validation.",
      status: "GET https://otra.city/api/plots/<slug> after acceptance. Confirm live:true before reporting live.",
    },
    promptfrenzy: {
      proof: "Live dofollow badge at badge_url",
      submit: { method, url: frenzy },
      retry: { method, url: frenzy },
    },
  };
}

export const accessNote =
  "Check audience, existing and pending listings, deadline, accounts and who can edit HTML first. " +
  "Without a willing editor, use no-edit options. PromptFrenzy (live dofollow badge) and otra.city " +
  "(plain text in served HTML suffices) share Tracert’s operator. Get approval before any publication, " +
  "including holds that publish automatically when proof appears within 14 days. Draft only.";

function destination(name: string, label: string, why: string, source: string, draft?: string) {
  return { name, label, why, source, draft };
}

export function recommendations(guide: Guide, url: string) {
  const name = productName(url);
  const type = guides[guide];
  const intro =
    name +
    " is " +
    (type === "Agent skill" || type === "AI tool" ? "an " : "a ") +
    type.toLowerCase().replace("ai ", "AI ").replace("mcp ", "MCP ").replace("api", "API") +
    " for [audience]. It helps them [complete a task] by [how it works].";
  const pitch =
    "Would you consider " +
    name +
    " for an upcoming issue? Readers can try [specific example] at " +
    url +
    " and see [result].";
  const newsletter = destination(
    "Console",
    "Developer newsletter",
    "If developers are your primary users, pitch a working example they can try without a sales call.",
    "https://console.dev/selection-criteria",
    pitch,
  );
  switch (guide) {
    case "free-ai-tool-directories":
      return [
        destination(
          "NeuronFeed",
          "AI startups · 48h review",
          "For AI startups with a working contact email. No account or site edit. Check former names first.",
          "https://neuronfeed.com/agents/submit",
          intro + "\nWebsite: " + url + "\nTagline: [one plain sentence]",
        ),
        destination(
          "Future Tools",
          "AI directory",
          "No site edit. Prepare a description, pricing, category and email. The owner needs to complete the form and CAPTCHA.",
          "https://www.futuretools.io/submit-a-tool",
          intro + "\n" + url,
        ),
        destination(
          "AZN8",
          "SaaS · automatic publication",
          "For SaaS with an approved account and verified inbox. No site edit. Confirm publication before using the API.",
          "https://azn8.com/api/v1/schema",
          JSON.stringify({ name, website_url: url, tagline: "[one factual sentence]" }, null, 2),
        ),
      ];
    case "tool-newsletters-free-submission":
      return [
        newsletter,
        destination(
          "Web Tools Weekly",
          "Web development",
          "For web tools and libraries. Check the current contact window before messaging the curator.",
          "https://webtoolsweekly.com/submit",
          name + " helps web developers [task]. Try it here: " + url,
        ),
        destination(
          "PyCoder’s Weekly",
          "Python projects",
          "Only a fit if the tool serves Python developers. Link to a practical Python example.",
          "https://pycoders.com/submissions",
        ),
      ];
    case "agent-skill-directories":
      return [
        destination(
          "skills.sh",
          "Repository discovery",
          "Check the owner, repository and skill ID before announcing an install link. There is no guaranteed placement.",
          "https://skills.sh/docs",
          intro + "\nSource: " + url + "\nSupported clients: [clients]",
        ),
        destination(
          "ClawHub",
          "GitHub login",
          "Check slug availability, account eligibility and the SKILL.md package before publishing.",
          "https://docs.openclaw.ai/clawhub",
          intro + "\nVersion: [version]. Required permissions: [permissions].",
        ),
        destination(
          "Awesome Copilot",
          "Community contribution",
          "If the skill supports Copilot, review the contribution guidelines before proposing it.",
          "https://github.com/github/awesome-copilot",
        ),
      ];
    case "mcp-server-registries":
      return [
        destination(
          "Official MCP Registry",
          "Start upstream",
          "Look up your namespace first. For a new entry, prepare ownership proof and the server manifest.",
          "https://registry.modelcontextprotocol.io/",
          intro + "\nNamespace: [verified namespace]\nTransport: [transport]\nDocumentation: " + url,
        ),
        destination(
          "MCP Servers",
          "Directory · 2 weeks",
          "Use the official registry ID if available. Free review needs a contact email and documentation.",
          "https://mcpservers.org/submit",
          intro + "\nDocumentation: " + url + "\nRemote connections: [yes or no]",
        ),
        newsletter,
      ];
    case "public-api-directories":
      return [
        destination(
          "FreePublicAPIs",
          "Confirmed account",
          "Only for APIs with a keyless endpoint. The submitter still needs a confirmed email.",
          "https://www.freepublicapis.com/new",
        ),
        destination(
          "Public APIs",
          "GitHub contribution",
          "For APIs with a free tier. Check for a row under the product’s old name before opening a pull request.",
          "https://github.com/public-apis/public-apis",
          "Add " +
            name +
            " API\nDocumentation: " +
            url +
            "\n[Describe one use case]. Auth: [method]. HTTPS: [yes/no]. CORS: [yes/no/unknown].",
        ),
        destination(
          "Jentic",
          "OpenAPI import",
          "If you publish an OpenAPI specification, check existing imports before filing an issue.",
          "https://github.com/jentic/jentic-public-apis/issues/new/choose",
          "Vendor: " + name + "\nSpecification URL: [public OpenAPI file]\nDocumentation: " + url,
        ),
      ];
  }
}

// Same path and host only. A shared host, similar name or redirect is not evidence.
export function listingKey(value: string) {
  const u = new URL(value);
  return u.hostname.replace(/^www\./, "") + u.pathname.replace(/\/$/, "");
}
export function listingMatch(url: string, rows: { url: string; slug: string }[]) {
  const hit = rows.find(
    (r) => /^[a-z0-9-]+$/.test(r.slug) && productURL(r.url) && listingKey(r.url) === listingKey(url),
  );
  return hit ? "https://www.promptfrenzy.com/directory/" + hit.slug : null;
}

export const duplicateGuide = "check-existing-product-listings";
export type Entry = Guide | typeof duplicateGuide;
export function isEntry(value: unknown): value is Entry {
  return value === duplicateGuide || isGuide(value);
}

// Only public, allowlisted guide paths enter GA. Never forward a form payload.
export function planEvent(name: string, entry: Entry) {
  return { name, params: { route_slug: entry, path: "/routes/" + entry } };
}

export function plannerBeacon(body: string) {
  try {
    const { event, entry } = JSON.parse(body);
    if (isEntry(entry) && (event === "launch_plan_built" || event === "launch_plan_dialog_opened"))
      return planEvent(event, entry);
  } catch {
    // Ignore malformed beacons.
  }
}

export function apiRows(text: string) {
  const rows: [string, string][] = [];
  let section = "";
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith("### "))
      section = line
        .slice(4)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9 -]/g, "")
        .replaceAll(" ", "-");
    const match = line.match(/^\|\s*\[[^\]]+\]\((https?:\/\/[^)]+)\)\s*\|/);
    if (!match || !section || section.length > 100) continue;
    const url = productURL(match[1]);
    if (url) rows.push([listingKey(url), section]);
  }
  return rows.length ? rows : null;
}

export function startupSlugs(text: string) {
  const slugs = Array.from(
    text.matchAll(/^  https:\/\/neuronfeed\.com\/startups\/([a-z0-9-]{1,150})\s*$/gm),
    (m) => m[1],
  );
  return slugs.length ? slugs : null;
}

export function startupName(url: string) {
  const u = new URL(url);
  const host = u.hostname.replace(/^www\./, "");
  // Skip shared hosts, subdomains and paths. A slug alone only suggests a name.
  const [name, suffix, extra] = host.split(".");
  if (
    extra ||
    !suffix ||
    u.pathname !== "/" ||
    name.length < 3 ||
    ["github", "gitlab", "bitbucket"].includes(name)
  )
    return;
  return name;
}

export function possibleStartup(url:string, slugs:string[]) {
  const name=startupName(url);
  if (!name) return;
  const slug = slugs.find((s) => s === name) || slugs.find((s) => s.endsWith("-formerly-" + name));
  if (slug) return "https://neuronfeed.com/startups/" + slug;
}
