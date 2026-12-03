import type { Metadata } from "next";
import Link from "next/link";
import { allCapabilities } from "@/lib/registry";

export const metadata: Metadata = {
  alternates: { canonical: "/capabilities" },
  title: "Capabilities",
  description: "Every capability in the Tracert registry: promise, status, price and contract.",
};

export default function Capabilities() {
  const caps = allCapabilities();
  return (
    <div className="container section">
      <h1 className="page-title" style={{ marginTop: "2.5rem" }}>Capabilities</h1>
      <p className="lede">
        {caps.length} in the registry. Each page is generated from the capability&rsquo;s TRACE
        Manifest: the same structured facts agents select on. Machine version:{" "}
        <a href="/index.json" className="mono">/index.json</a>.
      </p>

      {caps.length === 0 && (
        <div className="card" style={{ marginTop: "1.25rem" }}>
          <h2 style={{ margin: "0.3rem 0 0.5rem" }}>Nothing published yet</h2>
          <p className="small muted" style={{ margin: 0 }}>
            The registry is a clean slate. The first capability is one pull request away:{" "}
            <Link href="/publish">publish a capability</Link>.
          </p>
        </div>
      )}

      {caps.map(({ manifest }) => {
        const c = manifest.capability;
        return (
          <div className="card" key={c.id} style={{ marginTop: "1.25rem" }}>
            <h2 style={{ margin: "0.2rem 0 0.4rem", fontSize: "1.3rem" }}>
              <Link href={`/capabilities/${c.id}`}>{c.promise}</Link>
            </h2>
            <p className="small" style={{ margin: 0 }}>
              From {manifest.provider.name}.{" "}
              <span className={`pill pill-${c.status === "active" ? "active" : "draft"}`}>{c.status === "active" ? "Active" : c.status}</span>,{" "}
              {c.pricing.free ? <span className="pill pill-free">free</span> : <span className="pill">{c.pricing.mode}</span>}
              {c.operations.expected_latency_seconds ? `, about ${c.operations.expected_latency_seconds.p50} s typical` : ""}.
              {" "}Interfaces: {c.interfaces.map((i) => i.type).join(", ")}.
            </p>
            <p className="small muted" style={{ margin: "0.2rem 0 0" }}>
              <code>{c.id}</code> version {c.version}
            </p>
            {c.tags && (
              <p className="small muted" style={{ marginBottom: 0 }}>
                {c.tags.map((t) => `#${t}`).join("  ")}
              </p>
            )}
          </div>
        );
      })}

      <p className="small muted" style={{ marginTop: "2rem" }}>
        Want yours here? <Link href="/publish">Publish a capability</Link>. Free listings are
        first-class and never need a wallet.
      </p>
    </div>
  );
}
