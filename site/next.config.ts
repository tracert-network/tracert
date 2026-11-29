import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page and machine export is generated from the registry at build
  // time; nothing here needs request-time compute yet.
  trailingSlash: false,
  async redirects() {
    return [
      // The project's default Vercel hostname serves a second copy of the site.
      // Search engines index that copy (its llms.txt and route.md carry no
      // canonical tag) and reads there are not counted, so send its pages to the
      // real domain. /api is left alone: a client set up with the old hostname
      // keeps working, and some clients do not follow a redirect on POST.
      {
        source: "/:path((?!api(?:/|$)).*)",
        has: [{ type: "host", value: "tracert-gules.vercel.app" }],
        destination: "https://tracert.site/:path",
        permanent: true,
      },
      // Paths agents and tools probe for that live elsewhere here.
      { source: "/docs", destination: "/agents", permanent: true },
      { source: "/docs/mcp", destination: "/agents", permanent: true },
      { source: "/swagger.json", destination: "/openapi.json", permanent: true },
      { source: "/llm.txt", destination: "/llms.txt", permanent: true },
    ];
  },
};

export default nextConfig;
