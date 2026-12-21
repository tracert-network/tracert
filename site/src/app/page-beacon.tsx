"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// One first-party ping per page view, client-side navigations included, so the
// site can tell browsers that run JavaScript from scripts that only claim to be
// browsers. No cookies, no storage, no identifiers: the server hashes what it
// already sees (src/app/api/pv/route.ts, described on /privacy). The first ping
// of a visit also names the site the visitor came from: host only, never the
// page or query. Replaces
// Google's gtag.js, which set _ga cookies.
let landed = false;

function referrerHost(): string {
  try {
    return new URL(document.referrer).hostname;
  } catch {
    return "";
  }
}

export function PageBeacon() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname) return;
    // document.referrer doesn't change on client-side navigation, so send it once.
    const body = JSON.stringify(landed ? { path: pathname } : { path: pathname, referrer: referrerHost() });
    landed = true;
    if (navigator.sendBeacon?.("/api/pv", body)) return;
    void fetch("/api/pv", { method: "POST", body, keepalive: true }).catch(() => {});
  }, [pathname]);
  return null;
}
