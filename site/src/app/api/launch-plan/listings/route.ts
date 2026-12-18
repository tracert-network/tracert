import { productURL } from "@/lib/launch-plan";

// One public catalogue for everyone. Matching runs in the browser so the
// visitor's URL never reaches the directory or triggers a server-side fetch.
export const revalidate = 3600;
export const dynamic = "force-static";
export async function GET() {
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
    if (rows.length) return Response.json({ rows, generatedAt });
  } catch {
    // Catalogue availability should never block the planner or site build.
  }
  return Response.json({ rows: null });
}
