import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allCapabilities, getCapability } from "@/lib/registry";

function retentionText(r: { policy: string; max_hours?: number }): string {
  switch (r.policy) {
    case "none": return "Not retained";
    case "ephemeral": return "Held only for the duration of the request";
    case "fixed_window": return `Deleted after ${r.max_hours}h`;
    case "indefinite": return "Retained indefinitely";
    default: return "Undisclosed";
  }
}

function trainingText(t: string): string {
  switch (t) {
    case "none": return "Not used for training";
    case "opt_out": return "Used for training unless you opt out";
    case "opt_in": return "Used for training only if you opt in";
    case "yes": return "May be used for training";
    default: return "Undisclosed";
  }
}

// Only capabilities in the registry exist as pages; every other id is a clean
// 404, never a runtime render (which, with an empty registry, would 500).
export const dynamicParams = false;

export function generateStaticParams() {
  return allCapabilities().map(({ manifest }) => ({ id: manifest.capability.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const cap = getCapability(id);
  if (!cap) return {};
  const c = cap.manifest.capability;
  return {
    title: `${c.id}: ${c.pricing.free ? "free" : "pay-per-use"} capability`,
    description: c.promise,
    alternates: { canonical: `/capabilities/${c.id}`, types: { "application/json": `/capabilities/${c.id}/manifest.json` } },
  };
}

export default async function CapabilityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cap = getCapability(id);
  if (!cap) notFound();
  const { manifest, manifestHash, inputSchema, outputSchema } = cap;
  const c = manifest.capability;

  return (
    <div className="container section">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/capabilities">Capabilities</Link>
        <span aria-hidden>/</span>
        <span>{manifest.provider.name}, {manifest.service.name ?? manifest.service.id}</span>
      </nav>
      <h1 className="page-title">{c.promise}</h1>
      <p>
        <code>{c.id}</code> version {c.version}.{" "}
        <span className={`pill pill-${c.status === "active" ? "active" : "draft"}`}>{c.status === "active" ? "Active" : c.status}</span>
        {c.pricing.free && <>, <span className="pill pill-free">free, no wallet</span></>}.
      </p>
      {c.description && <p className="lede small">{c.description}</p>}

      <p className="small">
        Machine contract: <a href={`/capabilities/${c.id}/manifest.json`}>manifest.json</a>. Manifest hash{" "}
        <code>{manifestHash.slice(0, 23)}…</code>
      </p>

      {c.excludes && (
        <>
          <h2>Explicitly not promised</h2>
          <ul>{c.excludes.map((x) => <li key={x}>{x}</li>)}</ul>
        </>
      )}

      <h2>Price</h2>
      <p>
        {c.pricing.free
          ? "Free. No wallet, no account and no payment handshake; rejections cost nothing too."
          : c.pricing.mode === "fixed"
            ? `${c.pricing.amount?.value} ${c.pricing.amount?.currency} ${c.pricing.unit ?? "per invocation"}; payment offers: ${(c.pricing.payment_offers ?? []).join(", ")}`
            : `Quoted per invocation; payment offers: ${(c.pricing.payment_offers ?? []).join(", ")}`}
      </p>

      <h2>Contract</h2>
      <dl className="fact-list">
        <dt>Input</dt>
        <dd>
          {(c.input.media_types ?? []).join(", ")}
          {c.input.max_bytes ? `, max ${c.input.max_bytes.toLocaleString()} bytes` : ""}
          {c.input.notes ? <><br /><span className="muted small">{c.input.notes}</span></> : null}
        </dd>
        <dt>Output</dt>
        <dd>
          {(c.output.media_types ?? []).join(", ")}
          {c.output.notes ? <><br /><span className="muted small">{c.output.notes}</span></> : null}
        </dd>
      </dl>
      {inputSchema && (
        <details>
          <summary>Input schema (JSON Schema)</summary>
          <pre>{JSON.stringify(inputSchema, null, 2)}</pre>
        </details>
      )}
      {outputSchema && (
        <details>
          <summary>Output schema (JSON Schema)</summary>
          <pre>{JSON.stringify(outputSchema, null, 2)}</pre>
        </details>
      )}

      {c.errors && (
        <>
          <h2>Failure semantics</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Code</th><th>Meaning</th><th>Retriable</th></tr>
              </thead>
              <tbody>
                {c.errors.map((e) => (
                  <tr key={e.code}>
                    <td className="mono">{e.code}</td>
                    <td>{e.meaning}</td>
                    <td>{e.retriable ? "yes" : "no"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <h2>Interfaces</h2>
      <ul>
        {c.interfaces.map((i, idx) => (
          <li key={idx}>
            <code>{i.type}</code>
            {i.endpoint && <>: <code>{i.endpoint}</code></>}
            {i.docs_url && <>, <a href={i.docs_url}>docs</a></>}
            {i.openapi_url && <>, <a href={i.openapi_url}>OpenAPI</a></>}
            {i.agent_card && <>, <a href={i.agent_card}>Agent Card</a></>}
            {i.notes && <div className="small muted">{i.notes}</div>}
          </li>
        ))}
      </ul>

      <h2>Operational facts</h2>
      <dl className="fact-list">
        {c.operations.expected_latency_seconds && (
          <>
            <dt>Expected latency</dt>
            <dd>
              p50 {c.operations.expected_latency_seconds.p50}s
              {c.operations.expected_latency_seconds.p95 ? `, p95 ${c.operations.expected_latency_seconds.p95}s` : ""}
            </dd>
          </>
        )}
        {c.operations.timeout_seconds && (
          <>
            <dt>Timeout</dt>
            <dd>{c.operations.timeout_seconds} s. Every execution reaches a terminal state.</dd>
          </>
        )}
        <dt>Idempotency</dt>
        <dd className="mono">{c.operations.idempotency}</dd>
        {c.operations.availability_endpoint && (
          <>
            <dt>Availability signal</dt>
            <dd><a className="mono small" href={c.operations.availability_endpoint}>{c.operations.availability_endpoint}</a></dd>
          </>
        )}
      </dl>

      <h2>Data handling (declared)</h2>
      <dl className="fact-list">
        <dt>Input retention</dt>
        <dd>
          {retentionText(c.data_policy.input_retention)}
          {c.data_policy.input_retention.notes ? (
            <><br /><span className="muted small">{c.data_policy.input_retention.notes}</span></>
          ) : null}
        </dd>
        <dt>Training use</dt>
        <dd>{trainingText(c.data_policy.training_use)}</dd>
        {c.data_policy.subprocessors && (
          <>
            <dt>Subprocessors</dt>
            <dd><ul style={{ margin: 0 }}>{c.data_policy.subprocessors.map((s) => <li key={s}>{s}</li>)}</ul></dd>
          </>
        )}
        {c.data_policy.notes && (
          <>
            <dt>Notes</dt>
            <dd>{c.data_policy.notes}</dd>
          </>
        )}
      </dl>

      {c.evidence && (
        <>
          <h2>Evidence</h2>
          <ul>
            {c.evidence.public_examples && <li><a href={c.evidence.public_examples}>Public examples</a></li>}
            {c.evidence.recent_executions && <li><a href={c.evidence.recent_executions}>Recent executions</a></li>}
            {c.evidence.repository && <li><a href={c.evidence.repository}>Source repository</a></li>}
            {c.evidence.test_vectors && <li><span className="mono small">{c.evidence.test_vectors}</span> (test vectors, in-registry)</li>}
          </ul>
        </>
      )}

      <h2>Provenance</h2>
      <p>
        Integration: <strong>{c.provenance.integration_status.replace("_", " ")}</strong>
        {c.provenance.adapter_operator && (
          <>, adapter operated by <code>{c.provenance.adapter_operator}</code></>
        )}
      </p>
      {c.provenance.notes && <p className="small muted">{c.provenance.notes}</p>}

      <hr />
      <p className="small muted">
        This page is generated from the capability&rsquo;s TRACE Manifest, with no hand-written
        marketing. Verify the contract yourself against the{" "}
        <a href={`/capabilities/${c.id}/manifest.json`}>manifest</a> and the{" "}
        <a href="/schemas/manifest/v0.1">schema</a>.
      </p>
    </div>
  );
}
