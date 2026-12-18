import { productURL, apiRows, startupSlugs } from "@/lib/launch-plan";

// The same public catalogues for everyone. Matching runs in the browser so the
// visitor's URL never reaches the directory or triggers a server-side fetch.
export const revalidate = 3600;
export const dynamic = "force-static";
async function promptFrenzy() {
  try {
    const response = await fetch("https://www.promptfrenzy.com/.well-known/ai-tools.json", {
      redirect: "error",
      signal: AbortSignal.timeout(4500),
      next: { revalidate: 3600 },
    });
    if (!response.ok) throw new Error();
    const { tools, generatedAt } = await response.json();
    if (!Array.isArray(tools) || !tools.length || !Number.isFinite(Date.parse(generatedAt))) throw new Error();
    const rows = tools.flatMap((t) => {
      const url = productURL(t?.url);
      return url && typeof t.slug === "string" && /^[a-z0-9-]{1,150}$/.test(t.slug) ? [{ url, slug: t.slug }] : [];
    });
    if (rows.length) return { rows, generatedAt };
  } catch {
    // Catalogue availability should never block the planner or site build.
  }
  return null;
}

async function catalogue<T>(url: string, parse: (text: string) => T) {
  try {
    const response = await fetch(url, {
      redirect: "error",
      signal: AbortSignal.timeout(4500),
      next: { revalidate: 3600 },
    });
    if (response.ok) return parse(await response.text());
  } catch {
    // A missing source is unknown, never a negative match.
  }
  return null;
}

export async function GET() {
  const [prompt, apis, startups] = await Promise.all([
    promptFrenzy(),
    catalogue("https://raw.githubusercontent.com/public-apis/public-apis/master/README.md", apiRows),
    catalogue("https://neuronfeed.com/llms-full.txt", startupSlugs),
  ]);
  return Response.json({
    rows: prompt?.rows ?? null,
    generatedAt: prompt?.generatedAt,
    apis,
    startups,
    checkedAt: new Date().toISOString(),
  });
}
