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
          "For AI startups. Search for former names first. Include a working contact email for review.",
          "https://neuronfeed.com/agents/submit",
          intro + "\nWebsite: " + url + "\nTagline: [one plain sentence]",
        ),
        destination(
          "Future Tools",
          "AI directory",
          "Prepare a short description and category. The owner needs to complete the form and CAPTCHA.",
          "https://www.futuretools.io/submit-a-tool",
          intro + "\n" + url,
        ),
        newsletter,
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
export function listingMatch(url: string, rows: { url: string; slug: string }[]) {
  function key(value: string) {
    const u = new URL(value);
    return u.hostname.replace(/^www\./, "") + u.pathname.replace(/\/$/, "");
  }
  const hit = rows.find((r) => /^[a-z0-9-]+$/.test(r.slug) && productURL(r.url) && key(r.url) === key(url));
  return hit ? "https://www.promptfrenzy.com/directory/" + hit.slug : null;
}
