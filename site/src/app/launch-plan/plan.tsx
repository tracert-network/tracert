"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon, planKey } from "@/components/launch-planner";
import {
  accessNote,
  planDownload,
  hasBrief,
  directoryGuide,
  guides,
  isEntry,
  type Entry,
  listingKey,
  possibleStartup,
  startupName,
  isGuide,
  listingMatch,
  productName,
  productURL,
  recommendations,
  type Guide,
} from "@/lib/launch-plan";

type Product = { entry: Entry; url: string; guide: Guide };
async function request(body: object) {
  const res = await fetch("/api/launch-plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok)
    throw new Error(
      res.status === 429
        ? "Too many requests. Please try again later."
        : res.status === 410
          ? "This link has expired. Build a new plan for free."
          : "We couldn’t complete that request. Please try again later.",
    );
  return res.json();
}
function message(e: unknown) {
  return e instanceof Error && e.name === "Error" ? e.message : "Connection failed. Please try again.";
}

function Consent({ id, remove = false }: { id: string; remove?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  return (
    <section className="notice" aria-live="polite">
      {result ? (
        <p>
          {remove ? (
            "You’ve unsubscribed."
          ) : (
            <>
              Updates confirmed.{" "}
              <a
                href={"/launch-plan#unsubscribe=" + result}
                onClick={(e) => {
                  e.preventDefault();
                  location.replace(e.currentTarget.href);
                  location.reload();
                }}
              >
                Unsubscribe
              </a>
            </>
          )}
        </p>
      ) : (
        <>
          <p>
            {remove
              ? "Stop emails about new listing opportunities?"
              : "Would you like updates when a new listing opportunity fits this product?"}
          </p>
          <button
            className="link"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const data = await request({ id, action: remove ? "unsubscribe" : "confirm" });
                setResult(data.remove || "done");
                setError("");
              } catch (e) {
                setError(message(e));
              } finally {
                setBusy(false);
              }
            }}
          >
            {remove ? "Unsubscribe" : "Confirm updates"}
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

function EmailPlan({
  product,
  dialog,
  preview,
}: {
  preview: boolean;
  product: Product;
  dialog: React.RefObject<HTMLDialogElement | null>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");
  return (
    <dialog
      className="dialog"
      ref={dialog}
      aria-labelledby="email-title"
      onClose={() => {
        setError("");
        setSent("");
        dialog.current?.querySelector("form")?.reset();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) dialog.current?.close();
      }}
      onCancel={(e) => {
        if (busy) e.preventDefault();
      }}
    >
      <div className="pad">
        <button
          className="close"
          type="button"
          aria-label="Close"
          disabled={busy}
          onClick={() => dialog.current?.close()}
        >
          <Icon name="close" />
        </button>
        <div className="mailicon">
          <Icon name="mail" size={28} />
        </div>
        <h2 id="email-title">{sent ? "Check your inbox" : "Email me my launch plan"}</h2>
        {sent ? (
          <p role="status">{sent}</p>
        ) : (
          <>
            <p>
              Get your shortlist for <strong>{new URL(product.url).hostname}</strong>, source links and a private
              link to your drafts. The link expires in seven days.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (busy || preview) return;
                const form = new FormData(e.currentTarget);
                const updates = form.has("updates");
                setBusy(true);
                setError("");
                try {
                  await request({ ...product, action: "send", email: form.get("email"), updates });
                  setSent(
                    "Your plan is on its way." +
                      (updates
                        ? " Open the link in the email to confirm updates."
                        : " You haven’t been subscribed to updates."),
                  );
                } catch (err) {
                  setError(message(err));
                } finally {
                  setBusy(false);
                }
              }}
            >
              <label htmlFor="plan-email">Email address</label>
              <input
                type="email"
                name="email"
                id="plan-email"
                required
                maxLength={254}
                placeholder="you@example.com"
                disabled={busy || preview}
              />
              <label className="opt">
                <input type="checkbox" name="updates" disabled={busy} />
                <span>
                  Also email me when a new listing opportunity fits {productName(product.url)}.
                  <small>Optional. Confirm by email. Unsubscribe at any time.</small>
                </span>
              </label>
              {error && <p role="alert">{error}</p>}
              {preview && <p role="status">Preview only. Email delivery is disabled.</p>}
              <button className="btn" disabled={busy || preview}>
                {busy ? "Sending…" : "Send my plan"} <Icon name="arrow" />
              </button>
            </form>
          </>
        )}
        <button className="cancel link" disabled={busy} onClick={() => dialog.current?.close()}>
          {sent ? "Back to my plan" : "Keep reading without email"}
        </button>
        <p className="fine">
          One email unless you opt in.{" "}
          <Link href="/privacy" target="_blank">
            Privacy
          </Link>
        </p>
      </div>
    </dialog>
  );
}

function track(event: "launch_plan_download_clicked" | "launch_plan_built" | "launch_plan_dialog_opened", entry: Entry) {
  const body = JSON.stringify({ event, entry });
  void fetch("/api/pv", { method: "POST", body, keepalive: true }).catch(() => {});
}

type Snapshot = {
  rows?: { url: string; slug: string }[] | null;
  apis?: [string, string][] | null;
  startups?: string[] | null;
  checkedAt?: string;
};
function Listings({ url }: { url: string }) {
  const [snapshot, setSnapshot] = useState<Snapshot>();
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/launch-plan/listings", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : {}))
      .then((data) => {
        if (!controller.signal.aborted) setSnapshot(data || {});
      })
      .catch(() => {
        if (!controller.signal.aborted) setSnapshot({});
      });
    return () => controller.abort();
  }, []);
  const key = listingKey(url);
  const section = snapshot?.apis?.find(([candidate]) => candidate === key)?.[1];
  const sources = [
    { name: "PromptFrenzy", available: snapshot?.rows, link: snapshot?.rows && listingMatch(url, snapshot.rows) },
    {
      name: "Public APIs",
      available: snapshot?.apis,
      link: section && "https://github.com/public-apis/public-apis#" + section,
    },
    {
      name: "NeuronFeed",
      available: snapshot?.startups,
      link: snapshot?.startups && possibleStartup(url, snapshot.startups),
      hint: true,
    },
  ];
  return (
    <section className="skip" aria-live="polite">
      <h3>Listing check</h3>
      {!snapshot ? (
        <p>Checking three directories…</p>
      ) : (
        <>
          {sources.map(({ name, available, link, hint }) => (
            <p className="directory" key={name}>
              <strong>{name}</strong>
              {!available ? (
                "Unavailable · status unknown"
              ) : link ? (
                <a href={link} target="_blank" rel="noreferrer">
                  {hint ? "Possible name match ↗" : "Exact URL match ↗"}
                </a>
              ) : hint ? (
                startupName(url) ? "No profile suggested" : "Name check unavailable for this URL"
              ) : (
                "No exact URL match"
              )}
              {link && (
                <small>
                  {hint
                    ? " Verify the company and website before submitting."
                    : " Check the entry before submitting again."}
                </small>
              )}
            </p>
          ))}
          {snapshot.checkedAt && <small>Checked {snapshot.checkedAt.slice(0, 10)}</small>}
        </>
      )}
      <p>
        NeuronFeed compares names only on simple homepages. PromptFrenzy shares our operator. Check previous names
        and pending submissions separately.
      </p>
    </section>
  );
}

export function Plan({ emailEnabled, preview }: { emailEnabled: boolean; preview: boolean }) {
  const [product, setProduct] = useState<Product>();
  const [error, setError] = useState("");
  const [removal, setRemoval] = useState("");
  const [consent, setConsent] = useState<{ id: string; remove?: boolean }>();
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const hash = new URLSearchParams(location.hash.slice(1));
        const remove = hash.get("unsubscribe");
        if (remove) {
          setConsent({ id: remove, remove: true });
          return;
        }
        const id = hash.get("plan");
        const saved = id
          ? await request({ id, action: "read" })
          : JSON.parse(sessionStorage.getItem(planKey) || "null");
        if (!active) return;
        const url = productURL(saved?.url);
        if (!url || !isGuide(saved?.guide)) return setError("Start with a public product URL to build your plan.");
        const entry = isEntry(saved.entry) ? saved.entry : saved.guide;
        setProduct({ url, guide: saved.guide, entry });
        if (!id && saved.fresh === true) {
          sessionStorage.setItem(planKey, JSON.stringify({ url, guide: saved.guide, entry }));
          if (!preview) track("launch_plan_built", entry);
        }
        if (id && saved.removal) setRemoval(saved.removal);
        if (id && saved.pending) setConsent({ id });
      } catch (e) {
        if (active) setError(message(e));
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);
  if (consent?.remove)
    return (
      <div className="container section lp">
        <Consent {...consent} />
      </div>
    );
  if (!product)
    return (
      <div className="container section lp">
        <p role="status">{error || "Opening your plan…"}</p>
        {error && <Link href="/routes/free-ai-tool-directories">Start a plan</Link>}
      </div>
    );
  const { url, guide } = product;
  const steps = recommendations(guide, url);
  const download = planDownload(guide, url);
  const open = () => {
    modal.current?.showModal();
    if (!preview) track("launch_plan_dialog_opened", product.entry);
  };
  return (
    <div className="container section lp results">
      <Link href={"/routes/" + product.entry}>← Back to the guide</Link>
      <div className="eyebrow">Free launch plan</div>
      <h1>Where to launch {productName(url)}</h1>
      <p className="intro">{url}</p>
      <label className="type">
        Plan for{" "}
        <select
          value={guide}
          onChange={(e) => {
            const category = e.target.value;
            if (isGuide(category)) setProduct({ ...product, guide: category });
          }}
        >
          {Object.entries(guides).map(([slug, label]) => (
            <option key={slug} value={slug}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {consent && <Consent {...consent} />}
      {removal && (
        <button className="link" onClick={() => setConsent({ id: removal, remove: true })}>
          Unsubscribe from updates
        </button>
      )}
      {emailEnabled && (
        <button className="btn mobilemail" onClick={open}>
          <Icon name="mail" />
          Email me this plan
        </button>
      )}
      <div className="cols">
        <section>
          <div className="between title">
            <h2>Recommended next steps</h2>
            <span>{steps.length} options</span>
          </div>
          <p className="muted small">
            {guide === directoryGuide ? accessNote : "Based on your selected product type. Verify eligibility and replace bracketed details before submitting."}
          </p>
          {steps.map((step, i) => (
            <article className="stop" key={guide + step.name}>
              <span className="num">{i + 1}</span>
              <div className="content">
                <div className="between">
                  <h3>{step.name}</h3>
                  <small>{step.label}</small>
                </div>
                <p>{step.why}</p>
                {step.draft && (
                  <details>
                    <summary>View {step.name === "Console" ? "pitch" : "listing"} draft</summary>
                    <p className="draft">{step.draft}</p>
                  </details>
                )}
                <a href={step.source} target="_blank" rel="noreferrer">
                  Review requirements ↗
                </a>
              </div>
            </article>
          ))}
        </section>
        <aside>
          <div className="lp-sign save">
            <div className="border">
              <Icon name="mail" size={32} />
              <h2>Keep your plan handy</h2>
              <p>{hasBrief(guide) ? "Download your drafts and an agent prompt for AI directories, newsletters and startup listings." : "Save the shortlist, source links and drafts for later."}</p>
              {emailEnabled && (
                <button className="btn white" onClick={open}>
                  Email me this plan <Icon name="arrow" />
                </button>
              )}
              <a
                className="download"
                onClick={() => { if (!preview) track("launch_plan_download_clicked", product.entry); }}
                href={"data:text/plain;charset=utf-8," + encodeURIComponent(download)}
                download="tracert-launch-plan.txt"
              >
                Download plan ↓
              </a>
            </div>
          </div>
          <Listings key={url} url={url} />
        </aside>
      </div>
      {emailEnabled && <EmailPlan preview={preview} dialog={modal} product={product} />}
    </div>
  );
}
