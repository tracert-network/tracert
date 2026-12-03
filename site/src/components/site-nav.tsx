"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS: { href: string; label: string; section?: string }[] = [
  { href: "/routes", label: "Routes", section: "/routes" },
  { href: "/routes#topics", label: "Topics" },
  { href: "/routes#install", label: "Use with your agent" },
  { href: "/demand", label: "Demand", section: "/demand" },
  { href: "/capabilities", label: "Registry", section: "/capabilities" },
  { href: "/about", label: "About", section: "/about" },
  { href: "/agents", label: "For agents", section: "/agents" },
];

/** Main navigation; marks the section the current page belongs to. */
export function SiteNav() {
  const path = usePathname() ?? "/";
  return (
    <nav className="site-nav" aria-label="Main">
      {LINKS.map(({ href, label, section }) => {
        const current = section && (path === section || path.startsWith(`${section}/`));
        return (
          <Link key={href} href={href} aria-current={current ? "page" : undefined}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
