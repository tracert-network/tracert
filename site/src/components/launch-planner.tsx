"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { productURL, guides, duplicateGuide, isGuide, type Entry } from "@/lib/launch-plan";
import "./launch-planner.css";

export const planKey = "tracert:plan";
const shapes = {
  arrow: "M3 12h18m-7-7 7 7-7 7",
  check: "M4 12l5 5L20 6",
  close: "M5 5l14 14M19 5 5 19",
  mail: "M2 4h20v16H2z M2 5l10 8L22 5",
  globe: "M2 12h20M12 2q-9 10 0 20 9-10 0-20Z M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20",
  route:
    "M8 17h9a2.8 2.8 0 0 0 0-5.6H7A2.7 2.7 0 0 1 7 6h9 M8 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M22 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
};

export function Icon({ name, size = 20 }: { name: keyof typeof shapes; size?: number }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={shapes[name]} />
    </svg>
  );
}

export function LaunchPlanner({ guide }: { guide: Entry }) {
  const [error, setError] = useState("");
  const duplicate = guide === duplicateGuide;
  const router = useRouter();
  return (
    <section className="lp">
      <div className="lp-sign planner">
        <div className="border">
          <div className="eyebrow">
            <Icon name="route" />
            Free launch planner
          </div>
          <h2>{duplicate ? "Is your product already listed?" : "Where should you list your product?"}</h2>
          <p>
            {duplicate
              ? "Check three directories for matches, then get a launch plan for your product."
              : "Check for an existing listing, find places to launch and get a draft for your best match."}
          </p>
          <form
            method="dialog"
            className={duplicate ? "url lookup" : "url"}
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const category = duplicate ? form.get("category") : guide;
              if (!isGuide(category)) return setError("Choose a product type.");
              const url = productURL(form.get("product"));
              if (!url)
                return setError(
                  "Enter a public website, such as example.com, without credentials, query parameters or a fragment.",
                );
              try {
                sessionStorage.setItem(
                  planKey,
                  JSON.stringify({ guide: category, entry: guide, url, fresh: true }),
                );
                router.push("/launch-plan");
              } catch {
                setError("Allow session storage to open your plan in this tab.");
              }
            }}
          >
            {duplicate && (
              <select required name="category" aria-label="Product type" defaultValue="">
                <option value="" disabled>
                  Product type
                </option>
                {Object.entries(guides).map(([slug, label]) => (
                  <option key={slug} value={slug}>
                    {label}
                  </option>
                ))}
              </select>
            )}
            <div className="field">
              <Icon name="globe" />
              <input
                name="product"
                inputMode="url"
                type="text"
                maxLength={400}
                required
                aria-label="Public product URL"
                placeholder="https://yourproduct.com"
                autoComplete="off"
                spellCheck={false}
                onChange={() => setError("")}
              />
            </div>
            <button className="btn dark">
              Build my free plan <Icon name="arrow" />
            </button>
          </form>
          {error && <p role="alert">{error}</p>}
          <div className="items">
            {["No account", "No email required", "Nothing submitted"].map((t) => (
              <span key={t} className="inline">
                <Icon name="check" size={17} />
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
