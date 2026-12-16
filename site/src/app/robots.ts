import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    // Outcome reports are for agents that used a route, never for crawlers (d-18e0f8).
    rules: { userAgent: "*", allow: "/", disallow: "/api/routes/outcome" },
    sitemap: "https://tracert.site/sitemap.xml",
  };
}
